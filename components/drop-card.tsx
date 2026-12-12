"use client";

import { useState } from "react";
import type { Drop } from "@/lib/contract";
import { Countdown } from "@/components/countdown";
import { CodeDisplay } from "@/components/code-display";
import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";

type DropCardState =
  | { kind: "claimable" }
  | { kind: "claiming" }
  | { kind: "claimed"; code: string }
  | { kind: "sold_out" }
  | { kind: "ended" };

interface DropCardProps {
  drop: Drop;
  initialState?: DropCardState;
  onClaim?: (dropId: string) => Promise<{ code: string } | null>;
}

export function DropCard({ drop, initialState, onClaim }: DropCardProps) {
  const now = Date.now();
  const ended = new Date(drop.endsAt).getTime() <= now;
  const soldOut = drop.claimedCount >= drop.cap;

  const defaultState: DropCardState = ended
    ? { kind: "ended" }
    : soldOut
      ? { kind: "sold_out" }
      : { kind: "claimable" };

  const [state, setState] = useState<DropCardState>(initialState ?? defaultState);

  async function handleClaim() {
    if (!onClaim) return;
    setState({ kind: "claiming" });
    const result = await onClaim(drop.id);
    if (result) {
      setState({ kind: "claimed", code: result.code });
    } else {
      setState({ kind: "claimable" });
    }
  }

  const spotsLeft = drop.cap - drop.claimedCount;

  return (
    <div className="flex-shrink-0 w-[280px] rounded-2xl border border-[var(--pink-border)]/20 bg-card p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground truncate">
            {drop.partnerName}
          </p>
          <h3 className="text-sm font-semibold truncate">{drop.title}</h3>
        </div>
        <Zap className="w-4 h-4 text-[var(--pink)] shrink-0 mt-0.5" />
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {spotsLeft > 0 ? `${spotsLeft} left` : "Sold out"}
        </span>
        {!ended && <Countdown endsAt={drop.endsAt} />}
        {ended && <span className="text-muted-foreground">Ended</span>}
      </div>

      {state.kind === "claimable" && (
        <Button
          onClick={handleClaim}
          className="h-10 text-sm font-semibold bg-[var(--pink)] hover:bg-[var(--pink)]/90 text-white rounded-xl animate-pulse-pink"
        >
          CLAIM
        </Button>
      )}

      {state.kind === "claiming" && (
        <Button
          disabled
          className="h-10 text-sm font-semibold bg-[var(--pink)]/60 text-white rounded-xl"
        >
          Claiming...
        </Button>
      )}

      {state.kind === "claimed" && (
        <div className="flex justify-center">
          <CodeDisplay code={state.code} />
        </div>
      )}

      {state.kind === "sold_out" && (
        <div className="h-10 flex items-center justify-center text-sm text-muted-foreground">
          Sold out
        </div>
      )}

      {state.kind === "ended" && (
        <div className="h-10 flex items-center justify-center text-sm text-muted-foreground">
          Ended
        </div>
      )}
    </div>
  );
}
