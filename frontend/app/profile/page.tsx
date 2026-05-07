"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { ApiError } from "@/lib/api";
import { UserProfile } from "@/lib/types";
import { minutesToHours } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";

export default function ProfilePage() {
  const router = useRouter();
  const session = useAuthStore((state) => state.session);
  const hydrated = useAuthStore((state) => state.hydrated);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    username: "",
    avatar: "",
    bio: "",
    studyInterests: ""
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: ""
  });

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    
    if (!session?.accessToken) {
      router.push("/login");
      return;
    }

    api.profile(session.accessToken)
      .then((data) => {
        setProfile(data);
        setForm({
          username: data.username,
          avatar: data.avatar,
          bio: data.bio,
          studyInterests: data.studyInterests
        });
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 403) {
          clearSession();
          router.push("/login");
          return;
        }
        setError(err instanceof Error ? err.message : "Unable to load profile");
      })
      .finally(() => setLoading(false));
  }, [router, session?.accessToken, hydrated, clearSession]);

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    if (!session?.accessToken) {
      return;
    }
    try {
      setSaving(true);
      setError("");
      setMessage("");
      const updated = await api.updateProfile(form, session.accessToken);
      setProfile(updated);
      setMessage("Profile updated.");
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        clearSession();
        router.push("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "Unable to update profile");
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(event: FormEvent) {
    event.preventDefault();
    if (!session?.accessToken) {
      return;
    }
    try {
      setChangingPassword(true);
      setError("");
      setMessage("");
      await api.changePassword(passwordForm, session.accessToken);
      setPasswordForm({ currentPassword: "", newPassword: "" });
      setMessage("Password updated.");
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        clearSession();
        router.push("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "Unable to change password");
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <div className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr]">
        <Card className="bg-gradient-to-br from-[#f8fafc] to-[#e0f2fe]">
          {loading ? (
            <p className="text-sm text-slate-600">Loading profile...</p>
          ) : (
            <>
              <div className="flex items-center gap-4">
                <img src={form.avatar} alt={form.username} className="h-20 w-20 rounded-3xl border border-white/70 bg-white object-cover" />
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Focus identity</p>
                  <h1 className="mt-2 text-3xl font-semibold text-ink">{profile?.username}</h1>
                  <p className="text-sm text-slate-600">{profile?.email}</p>
                </div>
              </div>
              <div className="mt-8 grid gap-4">
                <div className="rounded-3xl bg-white/80 p-4">
                  <p className="text-sm text-slate-500">Role</p>
                  <p className="mt-1 text-xl font-semibold text-ink">{profile?.role}</p>
                </div>
                <div className="rounded-3xl bg-white/80 p-4">
                  <p className="text-sm text-slate-500">Study hours</p>
                  <p className="mt-1 text-xl font-semibold text-ink">{minutesToHours((profile?.studyHours ?? 0) * 60)}</p>
                </div>
                <div className="rounded-3xl bg-white/80 p-4">
                  <p className="text-sm text-slate-500">Streak</p>
                  <p className="mt-1 text-xl font-semibold text-ink">{profile?.streak ?? 0} days</p>
                </div>
                <div className="rounded-3xl bg-white/80 p-4">
                  <p className="text-sm text-slate-500">Productivity score</p>
                  <p className="mt-1 text-xl font-semibold text-ink">{profile?.productivityScore ?? 0}</p>
                </div>
              </div>
            </>
          )}
        </Card>
        <div className="space-y-6">
          <Card>
            <h2 className="text-3xl font-semibold text-ink">Profile settings</h2>
            <p className="mt-2 text-sm text-slate-600">Keep your identity clear and polished across rooms, analytics, and live collaboration.</p>
            <form onSubmit={handleSave} className="mt-6 space-y-4">
              <Input value={form.username} onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))} placeholder="Username" />
              <Input value={form.avatar} onChange={(event) => setForm((current) => ({ ...current, avatar: event.target.value }))} placeholder="Avatar URL" />
              <textarea
                value={form.bio}
                onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))}
                placeholder="Bio"
                className="min-h-28 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none focus:border-ocean"
              />
              <textarea
                value={form.studyInterests}
                onChange={(event) => setForm((current) => ({ ...current, studyInterests: event.target.value }))}
                placeholder="Study interests"
                className="min-h-28 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none focus:border-ocean"
              />
              {error ? <p className="text-sm text-red-600">{error}</p> : null}
              {message ? <p className="text-sm text-emerald-600">{message}</p> : null}
              <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save profile"}</Button>
            </form>
          </Card>
          <Card>
            <h2 className="text-3xl font-semibold text-ink">Security</h2>
            <p className="mt-2 text-sm text-slate-600">Use a strong password and rotate it when your access pattern changes.</p>
            <form onSubmit={handleChangePassword} className="mt-6 space-y-4">
              <Input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(event) => setPasswordForm((current) => ({ ...current, currentPassword: event.target.value }))}
                placeholder="Current password"
              />
              <Input
                type="password"
                value={passwordForm.newPassword}
                onChange={(event) => setPasswordForm((current) => ({ ...current, newPassword: event.target.value }))}
                placeholder="New password"
              />
              <Button type="submit" disabled={changingPassword}>{changingPassword ? "Updating..." : "Change password"}</Button>
            </form>
          </Card>
        </div>
      </div>
    </main>
  );
}
