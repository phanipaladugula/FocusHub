"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const setSession = useAuthStore((state) => state.setSession);
  const router = useRouter();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const session = await api.register({ username, email, password });
      setSession(session);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create account");
    }
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <Card>
        <h1 className="font-display text-4xl font-bold text-ink">Create your focus ritual</h1>
        <p className="mt-3 text-sm text-slate-600">Join live study rooms, track streaks, and build consistency.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <Input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Username" />
          <Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" />
          <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" />
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <Button type="submit" className="w-full">Create Account</Button>
        </form>
      </Card>
    </main>
  );
}

