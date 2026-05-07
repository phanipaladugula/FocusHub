"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TimerState } from "@/lib/types";

export function TimerPanel({
  timer,
  onSync
}: {
  timer: TimerState | null;
  onSync: (payload: { focusMinutes: number; breakMinutes: number; mode: string; paused: boolean; remainingSeconds: number; startedAt?: string }) => void;
}) {
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);

  useEffect(() => {
    if (!timer) {
      return;
    }
    setFocusMinutes(timer.focusMinutes);
    setBreakMinutes(timer.breakMinutes);
  }, [timer]);

  useEffect(() => {
    if (!timer) {
      setSecondsLeft(focusMinutes * 60);
      return;
    }

    const tick = () => {
      if (timer.paused) {
        setSecondsLeft(timer.remainingSeconds);
        return;
      }

      const started = new Date(timer.startedAt).getTime();
      const elapsed = Math.max(0, Math.floor((Date.now() - started) / 1000));
      setSecondsLeft(Math.max(0, timer.remainingSeconds - elapsed));
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [timer, focusMinutes]);

  const clock = useMemo(() => {
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }, [secondsLeft]);

  return (
    <Card className="space-y-4 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Shared timer</p>
        <h3 className="mt-2 font-mono text-5xl font-bold text-ink tracking-wider">{clock}</h3>
        <p className="mt-2 text-sm text-slate-600">
          {timer ? (
            <>
              <span className="font-semibold">{timer.mode.toUpperCase()}</span>
              {" · "}
              <span className={timer.paused ? "text-orange-600" : "text-green-600"}>
                {timer.paused ? "Paused" : "Running"}
              </span>
              {" · Synced across the room"}
            </>
          ) : (
            "Set the next focus block for everyone in the room."
          )}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm font-medium text-slate-600">
          Focus Duration (min)
          <input
            type="number"
            min="1"
            max="60"
            value={focusMinutes}
            onChange={(event) => setFocusMinutes(Math.max(1, Number(event.target.value)))}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-ocean focus:outline-none"
          />
        </label>
        <label className="text-sm font-medium text-slate-600">
          Break Duration (min)
          <input
            type="number"
            min="1"
            max="30"
            value={breakMinutes}
            onChange={(event) => setBreakMinutes(Math.max(1, Number(event.target.value)))}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-ocean focus:outline-none"
          />
        </label>
      </div>
      <div className="flex gap-3">
        <Button
          onClick={() =>
            onSync({
              focusMinutes,
              breakMinutes,
              mode: "pomodoro",
              paused: false,
              remainingSeconds: timer?.paused ? secondsLeft : focusMinutes * 60,
              startedAt: new Date().toISOString()
            })
          }
          className="flex-1 rounded-full bg-green-500 text-white hover:bg-green-600"
        >
          {timer?.paused ? "Resume Session" : "Start Session"}
        </Button>
        <button
          onClick={() =>
            onSync({
              focusMinutes,
              breakMinutes,
              mode: "pomodoro",
              paused: true,
              remainingSeconds: secondsLeft,
              startedAt: timer?.startedAt ?? new Date().toISOString()
            })
          }
          className="rounded-full border-2 border-orange-400 px-5 py-3 text-sm font-semibold text-orange-600 hover:bg-orange-50"
        >
          Pause
        </button>
      </div>
    </Card>
  );
}
