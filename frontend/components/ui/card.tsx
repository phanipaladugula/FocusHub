import { PropsWithChildren } from "react";
import { cn } from "@/lib/utils";

export function Card({ children, className }: PropsWithChildren<{ className?: string }>) {
  return (
    <div className={cn("rounded-[28px] border border-white/60 bg-white/85 p-6 shadow-[0_20px_60px_rgba(17,24,39,0.08)] backdrop-blur", className)}>
      {children}
    </div>
  );
}

