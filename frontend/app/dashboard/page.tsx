"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { ApiError } from "@/lib/api";
import { Room } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RoomGrid } from "@/components/dashboard/room-grid";
import { useAuthStore } from "@/store/auth-store";

export default function DashboardPage() {
  const router = useRouter();
  const session = useAuthStore((state) => state.session);
  const hydrated = useAuthStore((state) => state.hydrated);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [form, setForm] = useState<{
    name: string;
    description: string;
    privateRoom: boolean;
    maxMembers: number;
    roomType: Room["roomType"];
    tags: string;
  }>({
    name: "",
    description: "",
    privateRoom: false,
    maxMembers: 12,
    roomType: "POMODORO",
    tags: ""
  });

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    api.rooms()
      .then(setRooms)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 403) {
          setError("Public rooms are unavailable right now.");
          return;
        }
        setError(err instanceof Error ? err.message : "Unable to load rooms");
      })
      .finally(() => setLoading(false));
  }, [hydrated]);

  async function handleCreateRoom(event: FormEvent) {
    event.preventDefault();
    if (!session?.accessToken) {
      setError("Please sign in before creating a room.");
      router.push("/login");
      return;
    }

    try {
      setCreating(true);
      setError("");
      const room = await api.createRoom(form, session.accessToken);
      setRooms((current) => [room, ...current]);
      router.push(`/rooms/${room.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        clearSession();
        setError("Session expired. Please sign in again before creating a room.");
        router.push("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "Unable to create room");
    } finally {
      setCreating(false);
    }
  }

  async function handleJoinPrivateRoom(event: FormEvent) {
    event.preventDefault();
    if (!session?.accessToken) {
      setError("Please sign in before joining a private room.");
      router.push("/login");
      return;
    }

    try {
      setJoining(true);
      setError("");
      const room = await api.joinRoomByCode(joinCode, session.accessToken);
      router.push(`/rooms/${room.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        clearSession();
        setError("Your session expired. Please sign in again.");
        router.push("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "Unable to join room");
    } finally {
      setJoining(false);
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Today&apos;s rhythm</p>
          <h1 className="mt-3 font-display text-5xl font-bold text-ink">Study with momentum, not friction.</h1>
          <p className="mt-4 max-w-2xl text-slate-600">
            Create polished live rooms, join private spaces by code, and run shared focus blocks that stay in sync for everyone.
          </p>
          {!session ? (
            <p className="mt-6 rounded-2xl bg-sand px-4 py-3 text-sm text-slate-700">
              Sign in to create rooms, save analytics, and join live sessions with your identity.
            </p>
          ) : null}
        </Card>
        <Card className="bg-gradient-to-br from-ocean to-[#0d688e] text-white">
          <p className="text-sm text-white/70">Quick stats</p>
          <div className="mt-6 grid gap-4">
            <div>
              <p className="text-4xl font-semibold">{rooms.length}</p>
              <p className="text-sm text-white/80">Public rooms available</p>
            </div>
            <div>
              <p className="text-4xl font-semibold">{session ? "Ready" : "Guest"}</p>
              <p className="text-sm text-white/80">Current access mode</p>
            </div>
          </div>
        </Card>
      </div>

      <section className="mt-10 grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-6">
          <Card>
            <h2 className="text-3xl font-semibold text-ink">Create a live room</h2>
            <p className="mt-2 text-sm text-slate-600">Launch a professional room with live chat, a shared timer, presence, and media collaboration.</p>
            <form onSubmit={handleCreateRoom} className="mt-6 space-y-4">
              <Input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="Room name"
              />
              <Input
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                placeholder="Short description"
              />
              <div className="grid gap-4 md:grid-cols-3">
                <Input
                  value={form.tags}
                  onChange={(event) => setForm((current) => ({ ...current, tags: event.target.value }))}
                  placeholder="Tags"
                />
                <Input
                  type="number"
                  min={2}
                  max={100}
                  value={form.maxMembers}
                  onChange={(event) => setForm((current) => ({ ...current, maxMembers: Number(event.target.value) }))}
                  placeholder="Max members"
                />
                <select
                  value={form.roomType}
                  onChange={(event) => setForm((current) => ({ ...current, roomType: event.target.value as Room["roomType"] }))}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none focus:border-ocean"
                >
                  <option value="POMODORO">Pomodoro</option>
                  <option value="SILENT">Silent</option>
                  <option value="DISCUSSION">Discussion</option>
                  <option value="COMPETITIVE">Competitive</option>
                </select>
              </div>
              <label className="flex items-center gap-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.privateRoom}
                  onChange={(event) => setForm((current) => ({ ...current, privateRoom: event.target.checked }))}
                />
                Private room
              </label>
              {error ? <p className="text-sm text-red-600">{error}</p> : null}
              <Button type="submit" disabled={creating}>{creating ? "Creating..." : "Create Room"}</Button>
            </form>
          </Card>
          <Card className="bg-gradient-to-br from-[#0f172a] to-[#1e293b] text-white">
            <h2 className="text-3xl font-semibold">Join a private room</h2>
            <p className="mt-2 text-sm text-white/70">Paste the invite code from your host to enter a private study space securely.</p>
            <form onSubmit={handleJoinPrivateRoom} className="mt-6 flex flex-col gap-4 sm:flex-row">
              <Input
                value={joinCode}
                onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
                placeholder="Enter invite code"
                className="bg-white text-ink"
              />
              <Button type="submit" disabled={joining}>{joining ? "Joining..." : "Join Room"}</Button>
            </form>
          </Card>
        </div>

        <div>
          <div className="mb-5">
            <h2 className="text-3xl font-semibold text-ink">Live study rooms</h2>
            <p className="mt-2 text-sm text-slate-600">Public rooms ready to join right now, with transparent structure and quicker handoff into focused work.</p>
          </div>
          {loading ? <Card>Loading rooms...</Card> : <RoomGrid rooms={rooms} />}
        </div>
      </section>
    </main>
  );
}
