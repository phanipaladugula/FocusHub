"use client";

import { useState } from "react";
import { Mic, MicOff, Camera, CameraOff, Monitor, Signal } from "lucide-react";
import { Card } from "@/components/ui/card";

interface ParticipantListProps {
  participants: Array<{
    userId: string;
    username: string;
    avatar: string;
    bio: string;
    studyInterests?: string;
    role?: string;
    cameraOn: boolean;
    micOn: boolean;
    screenSharing: boolean;
    speaking: boolean;
    isLocalUser?: boolean;
  }>;
  roomName?: string;
}

export function ParticipantList({
  participants,
  roomName = "Study Room"
}: ParticipantListProps) {
  const [selectedParticipantId, setSelectedParticipantId] = useState<string | null>(null);
  const selectedParticipant = participants.find((participant) => participant.userId === selectedParticipantId) ?? null;

  return (
    <Card className="flex flex-col h-full">
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
          {participants.length} {participants.length === 1 ? "Person" : "People"} Online
        </p>
        <h3 className="mt-2 text-2xl font-semibold text-ink">{roomName}</h3>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto pr-2">
        {participants.map((participant) => (
          <div
            key={participant.userId}
            className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-50 to-white p-3 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start gap-3">
              <img
                src={participant.avatar}
                alt={participant.username}
                className="h-10 w-10 rounded-full object-cover"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-ink truncate">
                    {participant.username}
                  </p>
                  {participant.isLocalUser && (
                    <span className="text-xs bg-blue-500/20 text-blue-700 px-2 py-0.5 rounded-full">
                      You
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 truncate">{participant.bio}</p>
                
                {/* Media Status Indicators */}
                <div className="mt-2 flex items-center gap-1.5">
                  {participant.speaking && (
                    <div className="flex items-center gap-1 text-green-600">
                      <Signal className="h-3 w-3" />
                      <span className="text-xs font-medium">Speaking</span>
                    </div>
                  )}
                </div>

                {/* Media Controls */}
                <div className="mt-2 flex items-center gap-2">
                  {participant.micOn ? (
                    <div className="flex items-center gap-1 bg-green-500/10 rounded-full px-2 py-1">
                      <Mic className="h-3.5 w-3.5 text-green-600" />
                      <span className="text-xs text-green-700">Mic</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 bg-red-500/10 rounded-full px-2 py-1">
                      <MicOff className="h-3.5 w-3.5 text-red-600" />
                      <span className="text-xs text-red-700">Muted</span>
                    </div>
                  )}

                  {participant.cameraOn ? (
                    <div className="flex items-center gap-1 bg-green-500/10 rounded-full px-2 py-1">
                      <Camera className="h-3.5 w-3.5 text-green-600" />
                      <span className="text-xs text-green-700">Cam</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 bg-slate-300/30 rounded-full px-2 py-1">
                      <CameraOff className="h-3.5 w-3.5 text-slate-600" />
                      <span className="text-xs text-slate-700">Off</span>
                    </div>
                  )}

                  {participant.screenSharing && (
                    <div className="flex items-center gap-1 bg-blue-500/10 rounded-full px-2 py-1">
                      <Monitor className="h-3.5 w-3.5 text-blue-600" />
                      <span className="text-xs text-blue-700">Screen</span>
                    </div>
                  )}
                </div>

                {!participant.isLocalUser && (
                  <button
                    onClick={() => setSelectedParticipantId(participant.userId)}
                    className="mt-3 rounded-full border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    View profile
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedParticipant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-4">
              <img
                src={selectedParticipant.avatar}
                alt={selectedParticipant.username}
                className="h-14 w-14 rounded-full object-cover"
              />
              <div>
                <h4 className="text-xl font-semibold text-ink">{selectedParticipant.username}</h4>
                <p className="text-sm text-slate-500">{selectedParticipant.role || "Participant"}</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-700">{selectedParticipant.bio || "No bio added yet."}</p>
            <p className="mt-2 text-sm text-slate-600">
              <span className="font-medium text-ink">Interests:</span> {selectedParticipant.studyInterests || "Not shared"}
            </p>
            <div className="mt-5">
              <button
                onClick={() => setSelectedParticipantId(null)}
                className="rounded-full bg-ocean px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b3d67]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
