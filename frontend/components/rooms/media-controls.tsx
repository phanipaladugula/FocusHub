"use client";

import { Mic, MicOff, Camera, CameraOff, Monitor, MonitorOff, PhoneOff } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MediaControlsProps {
  cameraOn: boolean;
  micOn: boolean;
  screenSharing: boolean;
  onCameraToggle: () => void;
  onMicToggle: () => void;
  onScreenShareToggle: () => void;
  onLeave: () => void;
  error?: string;
}

export function MediaControls({
  cameraOn,
  micOn,
  screenSharing,
  onCameraToggle,
  onMicToggle,
  onScreenShareToggle,
  onLeave,
  error
}: MediaControlsProps) {
  return (
    <div className="flex flex-col gap-3">
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {/* Mic Toggle */}
        <Button
          onClick={onMicToggle}
          className={`flex items-center gap-2 rounded-full px-4 py-2 font-medium transition-all ${
            micOn
              ? "bg-green-500/20 text-green-700 hover:bg-green-500/30"
              : "bg-red-500/20 text-red-700 hover:bg-red-500/30"
          }`}
        >
          {micOn ? (
            <>
              <Mic className="h-4 w-4" />
              Mic On
            </>
          ) : (
            <>
              <MicOff className="h-4 w-4" />
              Muted
            </>
          )}
        </Button>

        {/* Camera Toggle */}
        <Button
          onClick={onCameraToggle}
          className={`flex items-center gap-2 rounded-full px-4 py-2 font-medium transition-all ${
            cameraOn
              ? "bg-green-500/20 text-green-700 hover:bg-green-500/30"
              : "bg-slate-300/30 text-slate-700 hover:bg-slate-300/40"
          }`}
        >
          {cameraOn ? (
            <>
              <Camera className="h-4 w-4" />
              Camera
            </>
          ) : (
            <>
              <CameraOff className="h-4 w-4" />
              Camera Off
            </>
          )}
        </Button>

        {/* Screen Share Toggle */}
        <Button
          onClick={onScreenShareToggle}
          className={`flex items-center gap-2 rounded-full px-4 py-2 font-medium transition-all ${
            screenSharing
              ? "bg-blue-500/20 text-blue-700 hover:bg-blue-500/30"
              : "bg-slate-300/30 text-slate-700 hover:bg-slate-300/40"
          }`}
        >
          {screenSharing ? (
            <>
              <Monitor className="h-4 w-4" />
              Sharing
            </>
          ) : (
            <>
              <MonitorOff className="h-4 w-4" />
              Share Screen
            </>
          )}
        </Button>

        {/* Leave Button */}
        <Button
          onClick={onLeave}
          className="ml-auto flex items-center gap-2 rounded-full bg-red-500 px-4 py-2 text-white font-medium hover:bg-red-600"
        >
          <PhoneOff className="h-4 w-4" />
          Leave Room
        </Button>
      </div>
    </div>
  );
}
