"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

function formatCode(raw: string): string {
  const clean = raw.replace(/[^A-Z0-9]/gi, "").toUpperCase();
  if (clean.length <= 3) return clean;
  return clean.slice(0, 3) + "-" + clean.slice(3);
}

export function CodeDisplay({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={copy}
      className="flex items-center gap-3 px-6 py-4 rounded-xl border border-[var(--pink-border)]/30 bg-muted/50 hover:bg-muted transition-colors group"
    >
      <span className="font-mono text-[40px] font-bold tracking-[0.15em] text-foreground">
        {formatCode(code)}
      </span>
      {copied ? (
        <Check className="w-5 h-5 text-green-400 shrink-0" />
      ) : (
        <Copy className="w-5 h-5 text-muted-foreground group-hover:text-foreground shrink-0" />
      )}
    </button>
  );
}
