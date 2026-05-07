"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import { ParticipantGrid } from "./participant-grid";
import { ParticipantList } from "./participant-list";
import { MediaControls } from "./media-controls";
import { RoomSignalMessage } from "@/lib/types";

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
};

export function MediaPanel({
  client,
  roomId,
  currentUserId,
  participantIds,
  signal,
  participantProfiles = {},
  isHost = false,
  onExitRoom
}: {
  client: Client | null;
  roomId: string;
  currentUserId: string | undefined;
  participantIds: string[];
  signal: RoomSignalMessage | null;
  participantProfiles?: Record<string, any>;
  isHost?: boolean;
  onExitRoom?: () => void;
}) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState("");
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);
  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});
  const [mediaStatuses, setMediaStatuses] = useState<Record<string, { cameraOn: boolean; micOn: boolean; screenSharing: boolean; speaking: boolean }>>({});
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const pendingCandidatesRef = useRef<Map<string, RTCIceCandidateInit[]>>(new Map());
  const volumeAnalyzerRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const screenTrackRef = useRef<MediaStreamTrack | null>(null);
  const renegotiationTimersRef = useRef<Map<string, number>>(new Map());
  const streamRef = useRef<MediaStream | null>(null);
  const lastPublishedStatusRef = useRef<string>("");

  useEffect(() => {
    streamRef.current = stream;
  }, [stream]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
      screenTrackRef.current?.stop();
      peerConnectionsRef.current.forEach((connection) => connection.close());
      peerConnectionsRef.current.clear();
      audioContextRef.current?.close();
      renegotiationTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
      renegotiationTimersRef.current.clear();
    };
  }, []);

  const peerIds = useMemo(
    () => participantIds.filter((participantId) => participantId !== currentUserId),
    [currentUserId, participantIds]
  );

  // Setup audio analysis for speaking detection
  useEffect(() => {
    const activeAudioStream = stream?.getAudioTracks().length
      ? stream
      : cameraStreamRef.current?.getAudioTracks().length
        ? cameraStreamRef.current
        : null;
    if (!activeAudioStream) {
      setSpeaking(false);
      return;
    }

    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 2048;
      const microphone = audioContext.createMediaStreamSource(activeAudioStream);
      microphone.connect(analyser);

      audioContextRef.current = audioContext;
      volumeAnalyzerRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      let animationId: number;

      const checkVolume = () => {
        analyser.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        setSpeaking(average > 30);
        animationId = requestAnimationFrame(checkVolume);
      };

      checkVolume();

      return () => {
        cancelAnimationFrame(animationId);
        audioContext.close().catch(() => {});
      };
    } catch (error) {
      console.error("Audio context setup failed:", error);
    }
  }, [stream]);

  function publishSignal(payload: Omit<RoomSignalMessage, "roomId" | "senderId">) {
    if (!client?.connected || !currentUserId) {
      return;
    }
    client.publish({
      destination: "/app/rooms.signal",
      body: JSON.stringify({
        roomId,
        senderId: currentUserId,
        ...payload
      })
    });

  }

  function publishMediaStatus(nextStatus: { cameraOn: boolean; micOn: boolean; screenSharing: boolean; speaking: boolean }) {
    const serialized = JSON.stringify(nextStatus);
    if (serialized === lastPublishedStatusRef.current) {
      return;
    }
    lastPublishedStatusRef.current = serialized;
    publishSignal({
      targetId: null,
      signalType: "media-status",
      sdp: serialized,
      candidate: null,
      mid: null,
      lineIndex: null
    });
  }

  function attachStreamToPeers(nextStream: MediaStream) {
    peerConnectionsRef.current.forEach((connection) => {
      const senders = connection.getSenders();
      nextStream.getTracks().forEach((track) => {
        const existingSender = senders.find((sender) => sender.track?.kind === track.kind);
        if (existingSender) {
          existingSender.replaceTrack(track);
        } else {
          connection.addTrack(track, nextStream);
        }
      });
    });
  }

  async function renegotiatePeers(targetPeerIds: string[] = peerIds) {
    for (const peerId of targetPeerIds) {
      const connection = ensurePeerConnection(peerId);
      if (connection.signalingState !== "stable") {
        const existingTimer = renegotiationTimersRef.current.get(peerId);
        if (existingTimer) {
          window.clearTimeout(existingTimer);
        }
        const retryTimer = window.setTimeout(() => {
          void renegotiatePeers([peerId]);
        }, 300);
        renegotiationTimersRef.current.set(peerId, retryTimer);
        continue;
      }
      const existingTimer = renegotiationTimersRef.current.get(peerId);
      if (existingTimer) {
        window.clearTimeout(existingTimer);
        renegotiationTimersRef.current.delete(peerId);
      }
      const offer = await connection.createOffer();
      await connection.setLocalDescription(offer);
      publishSignal({
        targetId: peerId,
        signalType: "offer",
        sdp: offer.sdp ?? null,
        candidate: null,
        mid: null,
        lineIndex: null
      });
    }
  }

  function ensurePeerConnection(peerId: string) {
    const existing = peerConnectionsRef.current.get(peerId);
    if (existing) {
      return existing;
    }

    const connection = new RTCPeerConnection(RTC_CONFIG);
    if (stream) {
      stream.getTracks().forEach((track) => connection.addTrack(track, stream));
    }

    connection.onicecandidate = (event) => {
      if (!event.candidate) {
        return;
      }
      publishSignal({
        targetId: peerId,
        signalType: "ice-candidate",
        sdp: null,
        candidate: event.candidate.candidate,
        mid: event.candidate.sdpMid,
        lineIndex: event.candidate.sdpMLineIndex
      });
    };

    connection.ontrack = (event) => {
      const [remoteStream] = event.streams;
      if (!remoteStream) {
        return;
      }
      setRemoteStreams((current) => ({ ...current, [peerId]: remoteStream }));
    };

    connection.onconnectionstatechange = () => {
      if (["closed", "disconnected", "failed"].includes(connection.connectionState)) {
        setRemoteStreams((current) => {
          const next = { ...current };
          delete next[peerId];
          return next;
        });
      }
    };

    peerConnectionsRef.current.set(peerId, connection);
    return connection;
  }

  async function flushPendingCandidates(peerId: string) {
    const connection = peerConnectionsRef.current.get(peerId);
    const queued = pendingCandidatesRef.current.get(peerId);
    if (!connection || !queued?.length) {
      return;
    }
    for (const candidate of queued) {
      await connection.addIceCandidate(candidate);
    }
    pendingCandidatesRef.current.delete(peerId);
  }

  useEffect(() => {
    if (!stream || !currentUserId || !client?.connected) {
      return;
    }

    attachStreamToPeers(stream);

    void renegotiatePeers(peerIds);
  }, [client?.connected, currentUserId, peerIds, stream]);

  useEffect(() => {
    if (!signal || !currentUserId || signal.senderId === currentUserId) {
      return;
    }
    if (signal.targetId && signal.targetId !== currentUserId) {
      return;
    }

    const handleSignal = async () => {
      if (signal.signalType === "room-ended") {
        leaveRoom(false);
        return;
      }
      if (signal.signalType === "media-status") {
        if (signal.sdp) {
          try {
            const parsed = JSON.parse(signal.sdp) as { cameraOn: boolean; micOn: boolean; screenSharing: boolean; speaking: boolean };
            setMediaStatuses((current) => ({
              ...current,
              [signal.senderId]: {
                cameraOn: Boolean(parsed.cameraOn),
                micOn: Boolean(parsed.micOn),
                screenSharing: Boolean(parsed.screenSharing),
                speaking: Boolean(parsed.speaking)
              }
            }));
          } catch {
            // ignore malformed status payload
          }
        }
        return;
      }
      const connection = ensurePeerConnection(signal.senderId);
      if (signal.signalType === "offer" && signal.sdp) {
        if (connection.signalingState !== "stable") {
          await connection.setLocalDescription({ type: "rollback" });
        }
        await connection.setRemoteDescription({ type: "offer", sdp: signal.sdp });
        await flushPendingCandidates(signal.senderId);
        const answer = await connection.createAnswer();
        await connection.setLocalDescription(answer);
        publishSignal({
          targetId: signal.senderId,
          signalType: "answer",
          sdp: answer.sdp ?? null,
          candidate: null,
          mid: null,
          lineIndex: null
        });
      }

      if (signal.signalType === "answer" && signal.sdp) {
        await connection.setRemoteDescription({ type: "answer", sdp: signal.sdp });
        await flushPendingCandidates(signal.senderId);
      }

      if (signal.signalType === "ice-candidate" && signal.candidate) {
        const candidate: RTCIceCandidateInit = {
          candidate: signal.candidate,
          sdpMid: signal.mid ?? undefined,
          sdpMLineIndex: signal.lineIndex ?? undefined
        };
        if (connection.remoteDescription) {
          await connection.addIceCandidate(candidate);
        } else {
          const queued = pendingCandidatesRef.current.get(signal.senderId) ?? [];
          queued.push(candidate);
          pendingCandidatesRef.current.set(signal.senderId, queued);
        }
      }
    };

    void handleSignal().catch(() => setError("Media connection negotiation failed for a participant."));
  }, [currentUserId, signal]);

  useEffect(() => {
    publishMediaStatus({ cameraOn, micOn, screenSharing, speaking });
  }, [cameraOn, micOn, screenSharing, speaking]);

  async function startMedia(options: { video: boolean; audio: boolean }) {
    try {
      const nextStream = await navigator.mediaDevices.getUserMedia(options);
      setError("");
      setStream((current) => {
        current?.getTracks().forEach((track) => track.stop());
        return nextStream;
      });
      cameraStreamRef.current = nextStream;
      setCameraOn(options.video);
      setMicOn(options.audio);
      attachStreamToPeers(nextStream);
    } catch {
      setError("Camera or microphone access is blocked in your browser.");
    }
  }

  async function toggleCamera() {
    if (!stream) {
      await startMedia({ video: true, audio: micOn });
      return;
    }
    const videoTrack = stream.getVideoTracks()[0];
    if (!videoTrack) {
      try {
        const camOnly = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        const newVideoTrack = camOnly.getVideoTracks()[0];
        if (!newVideoTrack) {
          return;
        }
        cameraStreamRef.current?.addTrack(newVideoTrack);
        stream.addTrack(newVideoTrack);
        attachStreamToPeers(stream);
        setCameraOn(true);
        setError("");
        await renegotiatePeers();
      } catch {
        setError("Camera access is blocked in your browser.");
      }
      return;
    }
    videoTrack.enabled = !cameraOn;
    setCameraOn((current) => !current);
  }

  async function toggleMic() {
    if (!stream) {
      await startMedia({ video: cameraOn, audio: true });
      return;
    }
    const audioTrack = stream.getAudioTracks()[0];
    if (!audioTrack) {
      try {
        const micOnly = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
        const newAudioTrack = micOnly.getAudioTracks()[0];
        if (!newAudioTrack) {
          return;
        }
        cameraStreamRef.current?.addTrack(newAudioTrack);
        stream.addTrack(newAudioTrack);
        attachStreamToPeers(stream);
        setMicOn(true);
        setError("");
        await renegotiatePeers();
      } catch {
        setError("Microphone access is blocked in your browser.");
      }
      return;
    }
    audioTrack.enabled = !micOn;
    setMicOn((current) => !current);
  }

  async function toggleScreenShare() {
    if (screenSharing) {
      screenTrackRef.current?.stop();
      screenTrackRef.current = null;
      const fallbackStream = cameraStreamRef.current;
      const videoTrack = fallbackStream?.getVideoTracks()[0];
      peerConnectionsRef.current.forEach((connection) => {
        const sender = connection.getSenders().find((item) => item.track?.kind === "video");
        if (sender) {
          sender.replaceTrack(videoTrack ?? null);
        } else if (videoTrack && fallbackStream) {
          connection.addTrack(videoTrack, fallbackStream);
        }
      });
      setStream(fallbackStream ?? null);
      setCameraOn(Boolean(videoTrack));
      setScreenSharing(false);
      void renegotiatePeers();
      return;
    }
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const displayTrack = displayStream.getVideoTracks()[0];
      screenTrackRef.current = displayTrack;
      const mergedLocalStream = new MediaStream([displayTrack]);
      const audioTracks = cameraStreamRef.current?.getAudioTracks() ?? [];
      audioTracks.forEach((track) => mergedLocalStream.addTrack(track));
      peerConnectionsRef.current.forEach((connection) => {
        const sender = connection.getSenders().find((item) => item.track?.kind === "video");
        if (sender) {
          sender.replaceTrack(displayTrack);
        } else {
          connection.addTrack(displayTrack, mergedLocalStream);
        }
      });
      setStream(mergedLocalStream);
      setCameraOn(true);
      displayTrack.onended = () => {
        screenTrackRef.current = null;
        const fallbackStream = cameraStreamRef.current;
        const fallbackTrack = fallbackStream?.getVideoTracks()[0];
        peerConnectionsRef.current.forEach((connection) => {
          const sender = connection.getSenders().find((item) => item.track?.kind === "video");
          if (sender) {
            sender.replaceTrack(fallbackTrack ?? null);
          }
        });
        setStream(fallbackStream ?? null);
        setCameraOn(Boolean(fallbackTrack));
        setScreenSharing(false);
        void renegotiatePeers();
      };
      setScreenSharing(true);
      setError("");
      await renegotiatePeers();
    } catch {
      setError("Screen sharing was cancelled or blocked.");
    }
  }

  function finalizeLeave(endForEveryone: boolean) {
    if (client?.connected && currentUserId) {
      if (endForEveryone) {
        publishSignal({
          targetId: null,
          signalType: "room-ended",
          sdp: null,
          candidate: null,
          mid: null,
          lineIndex: null
        });
      }
      client.publish({
        destination: "/app/rooms.presence.leave",
        body: JSON.stringify({ roomId, userId: currentUserId, onlineCount: 0, participantIds: [] })
      });
    }
    setShowLeaveDialog(false);
    stream?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    screenTrackRef.current?.stop();
    screenTrackRef.current = null;
    peerConnectionsRef.current.forEach((connection) => connection.close());
    peerConnectionsRef.current.clear();
    setStream(null);
    setRemoteStreams({});
    setCameraOn(false);
    setMicOn(false);
    setScreenSharing(false);
    setSpeaking(false);
    onExitRoom?.();
  }

  function leaveRoom(askConfirmation = true) {
    if (askConfirmation) {
      setShowLeaveDialog(true);
      return;
    }
    finalizeLeave(false);
  }

  // Build participant list for display
  const participants = [
    {
      userId: currentUserId || "local",
      username: "You",
      avatar: participantProfiles[currentUserId || "local"]?.avatar || "https://api.dicebear.com/9.x/notionists/svg?seed=you",
      bio: participantProfiles[currentUserId || "local"]?.bio || "Your camera is active",
      cameraOn,
      micOn,
      screenSharing,
      speaking,
      stream: cameraOn || screenSharing ? stream || undefined : undefined,
      isLocalUser: true
    },
    ...peerIds.map((peerId) => ({
      userId: peerId,
      username: participantProfiles[peerId]?.username || `User ${peerId.slice(0, 6)}`,
      avatar: participantProfiles[peerId]?.avatar || "https://api.dicebear.com/9.x/notionists/svg?seed=" + peerId,
      bio: participantProfiles[peerId]?.bio || "Focused and studying",
      studyInterests: participantProfiles[peerId]?.studyInterests || "",
      role: participantProfiles[peerId]?.role || "STUDENT",
      cameraOn: mediaStatuses[peerId]?.cameraOn || Boolean(remoteStreams[peerId]),
      micOn: mediaStatuses[peerId]?.micOn || false,
      screenSharing: mediaStatuses[peerId]?.screenSharing || false,
      speaking: mediaStatuses[peerId]?.speaking || false,
      stream: remoteStreams[peerId],
      isLocalUser: false
    }))
  ];

  return (
    <div className="space-y-4">
      {/* Main Video Grid */}
      <div className="rounded-3xl overflow-hidden">
        <ParticipantGrid participants={participants.filter(p => p.stream || p.cameraOn)} />
      </div>

      {/* Media Controls */}
      <MediaControls
        cameraOn={cameraOn}
        micOn={micOn}
        screenSharing={screenSharing}
        onCameraToggle={toggleCamera}
        onMicToggle={toggleMic}
        onScreenShareToggle={toggleScreenShare}
        onLeave={leaveRoom}
        error={error}
      />

      {showLeaveDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-xl font-semibold text-ink">
              {isHost ? "Leave or end room?" : "Leave room?"}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {isHost
                ? "As host, you can end the room for everyone or leave only for yourself."
                : "You will leave this live room, but others can continue."}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {isHost && (
                <button
                  onClick={() => finalizeLeave(true)}
                  className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                >
                  End for everyone
                </button>
              )}
              <button
                onClick={() => finalizeLeave(false)}
                className="rounded-full bg-ocean px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b3d67]"
              >
                End for you
              </button>
              <button
                onClick={() => setShowLeaveDialog(false)}
                className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Participant List */}
      <ParticipantList
        participants={participants}
        roomName="Live Study Session"
      />
    </div>
  );
}
