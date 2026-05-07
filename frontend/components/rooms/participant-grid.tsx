"use client";

import { ParticipantCard } from "./participant-card";

interface ParticipantGridProps {
  participants: Array<{
    userId: string;
    username: string;
    avatar: string;
    cameraOn: boolean;
    micOn: boolean;
    screenSharing: boolean;
    speaking: boolean;
    stream?: MediaStream;
    isLocalUser?: boolean;
  }>;
}

export function ParticipantGrid({ participants }: ParticipantGridProps) {
  if (participants.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center rounded-3xl bg-slate-900">
        <div className="text-center text-slate-400">
          <p className="text-lg font-semibold">No participants yet</p>
          <p className="text-sm">Enable your camera to be visible to others</p>
        </div>
      </div>
    );
  }

  // 1 participant: full width
  if (participants.length === 1) {
    return (
      <div className="h-96 rounded-3xl overflow-hidden">
        <ParticipantCard {...participants[0]} />
      </div>
    );
  }

  // 2 participants: 1x2 grid
  if (participants.length === 2) {
    return (
      <div className="grid gap-4 grid-cols-2 auto-rows-96 rounded-3xl overflow-hidden">
        {participants.map((p) => (
          <ParticipantCard key={p.userId} {...p} />
        ))}
      </div>
    );
  }

  // 3-4 participants: 2x2 grid
  if (participants.length <= 4) {
    return (
      <div className="grid gap-4 grid-cols-2 auto-rows-64">
        {participants.map((p) => (
          <div key={p.userId} className="rounded-3xl overflow-hidden">
            <ParticipantCard {...p} />
          </div>
        ))}
      </div>
    );
  }

  // 5-9 participants: 3x3 grid
  if (participants.length <= 9) {
    return (
      <div className="grid gap-3 grid-cols-3 auto-rows-48">
        {participants.map((p) => (
          <div key={p.userId} className="rounded-2xl overflow-hidden">
            <ParticipantCard {...p} />
          </div>
        ))}
      </div>
    );
  }

  // 10+ participants: 4x grid with scroll
  return (
    <div className="grid gap-3 grid-cols-4 auto-rows-40 max-h-[500px] overflow-y-auto">
      {participants.map((p) => (
        <div key={p.userId} className="rounded-2xl overflow-hidden">
          <ParticipantCard {...p} />
        </div>
      ))}
    </div>
  );
}
