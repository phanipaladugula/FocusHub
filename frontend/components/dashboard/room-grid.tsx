import Link from "next/link";
import { Room } from "@/lib/types";
import { Card } from "@/components/ui/card";

export function RoomGrid({ rooms }: { rooms: Room[] }) {
  if (rooms.length === 0) {
    return (
      <Card className="text-center">
        <h3 className="text-2xl font-semibold text-ink">No public rooms yet</h3>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Create the first room from this dashboard and it will appear here instantly.
        </p>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {rooms.map((room) => (
        <Card key={room.id} className="flex flex-col gap-5 bg-gradient-to-br from-white to-slate-50">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-sky px-3 py-1 text-xs font-semibold uppercase tracking-wide text-ocean">
              {room.roomType}
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-xs text-slate-500">
              {room.privateRoom ? "Private" : "Public"} · {room.maxMembers} seats
            </span>
          </div>
          <div>
            <h3 className="text-xl font-semibold text-ink">{room.name}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{room.description}</p>
          </div>
          <div className="rounded-2xl bg-white/80 p-4 text-sm text-slate-600">
            <p className="font-medium text-ink">Invite code</p>
            <p className="mt-1 font-mono tracking-[0.2em] text-ocean">{room.inviteCode}</p>
          </div>
          <div className="mt-auto flex items-center justify-between">
            <span className="text-xs text-slate-500">{room.tags || "Deep focus, accountability"}</span>
            <Link href={`/rooms/${room.id}`} className="text-sm font-semibold text-ocean">
              Enter room
            </Link>
          </div>
        </Card>
      ))}
    </div>
  );
}
