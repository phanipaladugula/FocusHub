"use client";

import { useEffect, useState } from "react";
import { Client } from "@stomp/stompjs";
import { useRouter } from "next/navigation";
import { ChatPanel } from "@/components/rooms/chat-panel";
import { MediaPanel } from "@/components/rooms/media-panel";
import { TimerPanel } from "@/components/rooms/timer-panel";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { createSocketClient } from "@/lib/socket";
import { ChatMessage, PresenceEvent, PublicUserProfile, Room, RoomSignalMessage, SocketEnvelope, TimerState } from "@/lib/types";
import { isUuid } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { useRoomStore } from "@/store/room-store";

export default function RoomPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [room, setRoom] = useState<Room | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [error, setError] = useState("");
  const [timer, setTimer] = useState<TimerState | null>(null);
  const [signal, setSignal] = useState<RoomSignalMessage | null>(null);
  const [participantProfiles, setParticipantProfiles] = useState<Record<string, PublicUserProfile>>({});
  const session = useAuthStore((state) => state.session);
  const hydrated = useAuthStore((state) => state.hydrated);
  const messages = useRoomStore((state) => state.messages);
  const setMessages = useRoomStore((state) => state.setMessages);
  const addMessage = useRoomStore((state) => state.addMessage);
  const onlineCount = useRoomStore((state) => state.onlineCount);
  const setOnlineCount = useRoomStore((state) => state.setOnlineCount);
  const participantIds = useRoomStore((state) => state.participantIds);
  const setParticipantIds = useRoomStore((state) => state.setParticipantIds);
  const validRoomId = isUuid(params.id);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    if (!validRoomId) {
      setError("This room link is invalid. Open a room from the dashboard or create a new one.");
      setRoom(null);
      setMessages([]);
      setParticipantIds([]);
      return;
    }

    Promise.all([
      api.room(params.id),
      api.messages(params.id).catch(() => [] as ChatMessage[]),
      api.timer(params.id).catch(() => null as TimerState | null)
    ])
      .then(([roomResponse, messagesResponse, timerResponse]) => {
        setRoom(roomResponse);
        setMessages(messagesResponse);
        setTimer(timerResponse);
        setError("");
      })
      .catch((err) => {
        const message = err instanceof Error ? err.message : "Unable to load room";
        if (message.toLowerCase().includes("not found")) {
          setError("Room not found. It may have been deleted or the link is incorrect.");
        } else if (message.toLowerCase().includes("forbidden") || message.toLowerCase().includes("403")) {
          setError("You don't have access to this room. Join using invite code or sign in again.");
        } else {
          setError(message);
        }
        setRoom(null);
      });

    const socket = createSocketClient((activeClient) => {
      activeClient.subscribe(`/topic/rooms/${params.id}`, (frame) => {
        const event = JSON.parse(frame.body) as SocketEnvelope<ChatMessage | PresenceEvent | TimerState | RoomSignalMessage>;
        if (event.type === "NEW_MESSAGE") {
          addMessage(event.payload as ChatMessage);
        }
        if (event.type === "TIMER_UPDATED") {
          setTimer(event.payload as TimerState);
        }
        if (event.type === "USER_JOINED" || event.type === "USER_LEFT") {
          const presence = event.payload as PresenceEvent;
          setOnlineCount(presence.onlineCount);
          setParticipantIds(presence.participantIds);
        }
        if (event.type === "SIGNAL") {
          setSignal(event.payload as RoomSignalMessage);
        }
      });

      if (session?.userId) {
        activeClient.publish({
          destination: "/app/rooms.presence.join",
          body: JSON.stringify({ roomId: params.id, userId: session.userId, onlineCount: 0, participantIds: [] })
        });
      }
    });

    setClient(socket);
    return () => {
      if (session?.userId && socket.connected) {
        socket.publish({
          destination: "/app/rooms.presence.leave",
          body: JSON.stringify({ roomId: params.id, userId: session.userId, onlineCount: 0, participantIds: [] })
        });
      }
      socket.deactivate();
    };
  }, [params.id, session?.userId, setMessages, addMessage, setOnlineCount, setParticipantIds, validRoomId, hydrated]);

  function sendMessage(content: string) {
    if (!validRoomId) {
      return;
    }

    if (!client?.connected) {
      addMessage({
        id: crypto.randomUUID(),
        roomId: params.id,
        senderId: session?.userId ?? "local-user",
        senderName: "You",
        content,
        createdAt: new Date().toISOString()
      });
      return;
    }

    client.publish({
      destination: "/app/rooms.message",
      body: JSON.stringify({ roomId: params.id, senderId: session?.userId ?? null, content })
    });
  }

  function syncTimer(payload: { focusMinutes: number; breakMinutes: number; mode: string; paused: boolean; remainingSeconds: number; startedAt?: string }) {
    if (!validRoomId) {
      return;
    }

    client?.publish({
      destination: "/app/rooms.timer",
      body: JSON.stringify({
        roomId: params.id,
        ...payload,
        startedAt: payload.startedAt ?? (payload.paused ? timer?.startedAt : new Date().toISOString())
      })
    });
  }

  useEffect(() => {
    const uniqueParticipantIds = [...new Set(participantIds)].filter((participantId) => isUuid(participantId));
    if (uniqueParticipantIds.length === 0) {
      return;
    }
    void Promise.all(
      uniqueParticipantIds.map(async (userId) => {
        try {
          const profile = await api.publicProfile(userId);
          return [userId, profile] as const;
        } catch {
          return [userId, null] as const;
        }
      })
    ).then((entries) => {
      setParticipantProfiles((current) => {
        const next = { ...current };
        entries.forEach(([userId, profile]) => {
          if (profile) {
            next[userId] = profile;
          }
        });
        return next;
      });
    });
  }, [participantIds]);

  return (
    <main className="min-h-screen bg-[#0a1220] text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-[#0f1b31]">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-blue-200">Live room</p>
              <h1 className="mt-1 font-display text-3xl font-bold">{room?.name ?? "Room unavailable"}</h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-emerald-500/20 px-3 py-1.5 text-sm font-semibold text-emerald-200">
                {onlineCount} {onlineCount === 1 ? "person" : "people"} online
              </span>
              <span className="rounded-full bg-blue-500/20 px-3 py-1.5 text-sm font-semibold text-blue-100">
                {room?.roomType ?? "SILENT"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="mx-auto mt-6 max-w-7xl px-6">
          <Card className="border-red-400/30 bg-red-950/40">
            <p className="text-sm text-red-200">{error}</p>
            <div className="mt-3 flex gap-2">
              <Button onClick={() => router.push("/dashboard")} className="bg-red-600 text-white hover:bg-red-700">
                Back to dashboard
              </Button>
              <Button onClick={() => window.location.reload()} className="border border-red-300/60 bg-transparent text-red-100 hover:bg-red-900/30">
                Retry
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-6 py-6">
        <div className="grid gap-6 grid-cols-1 xl:grid-cols-[1fr_320px]">
          {/* Left: Video and Timer */}
          <div className="space-y-6">
            {/* Video Grid */}
            <div>
              <MediaPanel
                client={client}
                roomId={params.id}
                currentUserId={session?.userId}
                participantIds={participantIds}
                signal={signal}
                participantProfiles={participantProfiles}
                isHost={room?.hostId === session?.userId}
                onExitRoom={() => router.push("/dashboard")}
              />
            </div>

            {/* Timer */}
            <TimerPanel timer={timer} onSync={syncTimer} />

            {/* Room Info */}
            {room && (
              <Card className="border border-white/10 bg-white/5">
                <p className="text-sm leading-6 text-slate-200">{room.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-100">
                    Invite: {room.inviteCode}
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-100">
                    Max: {room.maxMembers} people
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-100">
                    Tags: {room.tags || "None"}
                  </span>
                </div>
              </Card>
            )}
          </div>

          {/* Right Sidebar: Chat */}
          <div className="h-fit sticky top-6">
            <ChatPanel messages={messages} onSend={sendMessage} />
          </div>
        </div>
      </div>
    </main>
  );
}
