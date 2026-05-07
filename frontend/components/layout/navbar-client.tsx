"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";

export function NavbarClient() {
  const router = useRouter();
  const pathname = usePathname();
  const session = useAuthStore((state) => state.session);
  const clearSession = useAuthStore((state) => state.clearSession);

  if (pathname.startsWith("/rooms/")) {
    return null;
  }

  async function handleLogout() {
    try {
      if (session?.refreshToken) {
        await api.logout(session.refreshToken);
      }
    } catch {
      // Ignore logout transport failures and still clear local auth.
    } finally {
      clearSession();
      router.push("/");
    }
  }

  return (
    <header className="sticky top-0 z-20 border-b border-white/60 bg-white/75 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-display text-2xl font-bold text-ink">
          FocusHub
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-slate-600 md:flex">
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/analytics">Analytics</Link>
          <Link href="/dashboard">Live Rooms</Link>
          {session ? <Link href="/profile">Profile</Link> : null}
        </nav>
        <div className="flex items-center gap-3">
          {session ? (
            <>
              <div className="hidden rounded-full bg-white px-4 py-2 text-sm text-slate-700 md:block">
                {session.username} · {session.role}
              </div>
              <button onClick={handleLogout} className="text-sm font-medium text-slate-700">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-slate-700">
                Sign in
              </Link>
              <Link href="/register">
                <Button>Start Focusing</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
