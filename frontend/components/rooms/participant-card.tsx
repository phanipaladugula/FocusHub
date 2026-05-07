"use client";

import { useRef, useEffect } from "react";
import { Mic, MicOff, Camera, CameraOff, Monitor } from "lucide-react";

interface ParticipantCardProps {
  userId: string;
  username: string;
  avatar: string;
  stream?: MediaStream;
  cameraOn: boolean;
  micOn: boolean;
  screenSharing: boolean;
  speaking: boolean;
  isLocalUser?: boolean;
}

export function ParticipantCard({
  userId,
  username,
  avatar,
  stream,
  cameraOn,
  micOn,
  screenSharing,
  speaking,
  isLocalUser = false
}: ParticipantCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const showVideo = Boolean(stream) && (isLocalUser ? cameraOn || screenSharing : true);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="relative h-full min-h-64 w-full overflow-hidden rounded-3xl bg-slate-900 shadow-xl transition-transform hover:scale-[1.02]">
      {/* Video or Avatar Background */}
      {showVideo ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocalUser}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
          <img
            src={avatar}
            alt={username}
            className="h-24 w-24 rounded-full object-cover ring-2 ring-white/30"
          />
        </div>
      )}

      {/* Speaking Indicator */}
      {speaking && (
        <div className="absolute inset-0 animate-pulse border-2 border-green-400 rounded-3xl" />
      )}

      {/* Status Overlay */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-white">{username}</p>
            {isLocalUser && (
              <p className="text-xs text-green-300">You</p>
            )}
          </div>
          <div className="flex gap-1">
            {micOn ? (
              <div className="rounded-full bg-green-500/30 p-2">
                <Mic className="h-4 w-4 text-green-300" />
              </div>
            ) : (
              <div className="rounded-full bg-red-500/30 p-2">
                <MicOff className="h-4 w-4 text-red-300" />
              </div>
            )}
            {cameraOn ? (
              <div className="rounded-full bg-green-500/30 p-2">
                <Camera className="h-4 w-4 text-green-300" />
              </div>
            ) : (
              <div className="rounded-full bg-red-500/30 p-2">
                <CameraOff className="h-4 w-4 text-red-300" />
              </div>
            )}
            {screenSharing && (
              <div className="rounded-full bg-blue-500/30 p-2">
                <Monitor className="h-4 w-4 text-blue-300" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Local User Badge */}
      {isLocalUser && (
        <div className="absolute top-3 right-3">
          <span className="rounded-full bg-green-500/80 px-3 py-1 text-xs font-semibold text-white">
            Local
          </span>
        </div>
      )}
    </div>
  );
}
