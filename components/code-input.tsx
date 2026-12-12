"use client";

import { useRef, useState } from "react";

interface CodeInputProps {
  onSubmit: (code: string) => void;
  disabled?: boolean;
}

export function CodeInput({ onSubmit, disabled }: CodeInputProps) {
  const [part1, setPart1] = useState("");
  const [part2, setPart2] = useState("");
  const ref2 = useRef<HTMLInputElement>(null);

  function handlePart1(value: string) {
    const clean = value.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 3);
    setPart1(clean);
    if (clean.length === 3) ref2.current?.focus();
  }

  function handlePart2(value: string) {
    const clean = value.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 3);
    setPart2(clean);
    if (clean.length === 3 && part1.length === 3) {
      onSubmit(part1 + clean);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && part1.length === 3 && part2.length === 3) {
      onSubmit(part1 + part2);
    }
  }

  const inputClass =
    "w-[100px] h-14 text-center font-mono text-2xl font-bold tracking-[0.2em] rounded-xl border border-[var(--pink-border)]/30 bg-muted/50 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-[var(--pink)] focus:border-transparent disabled:opacity-50";

  return (
    <div className="flex items-center gap-2" onKeyDown={handleKeyDown}>
      <input
        type="text"
        inputMode="text"
        autoComplete="off"
        maxLength={3}
        placeholder="ABC"
        value={part1}
        onChange={(e) => handlePart1(e.target.value)}
        disabled={disabled}
        className={inputClass}
      />
      <span className="text-2xl font-bold text-muted-foreground">-</span>
      <input
        ref={ref2}
        type="text"
        inputMode="text"
        autoComplete="off"
        maxLength={3}
        placeholder="123"
        value={part2}
        onChange={(e) => handlePart2(e.target.value)}
        disabled={disabled}
        className={inputClass}
      />
    </div>
  );
}
