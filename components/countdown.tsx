"use client";

import { useEffect, useState } from "react";

function formatRemaining(ms: number): string {
  if (ms <= 0) return "Ended";
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s}s`;
}

export function Countdown({ endsAt }: { endsAt: string }) {
  const [remaining, setRemaining] = useState(() =>
    new Date(endsAt).getTime() - Date.now(),
  );

  useEffect(() => {
    const id = setInterval(() => {
      const ms = new Date(endsAt).getTime() - Date.now();
      setRemaining(ms);
      if (ms <= 0) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  const ended = remaining <= 0;

  return (
    <span
      className={
        ended
          ? "text-muted-foreground"
          : remaining < 300_000
            ? "text-red-400 font-semibold"
            : "text-[var(--pink)] font-semibold"
      }
    >
      {formatRemaining(remaining)}
    </span>
  );
}
