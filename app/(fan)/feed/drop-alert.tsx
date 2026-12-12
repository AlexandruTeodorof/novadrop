"use client";

import { useState, useEffect, useTransition } from "react";
import { Zap, Loader2 } from "lucide-react";
import { claimDrop } from "@/lib/server/actions";
import type { Drop, DropCode, ClaimDropReason } from "@/lib/contract";

const ERROR_MESSAGES: Record<ClaimDropReason, string> = {
  sold_out: "All spots taken. More deals soon.",
  ended: "This deal just ended.",
  has_active_deal: "You already have a deal",
  not_eligible: "This deal isn't available to you right now.",
  already_claimed: "You already claimed this one!",
  unknown: "Something went wrong. Try again.",
};

export function DropAlert({
  drop,
  onClose,
  onClaimed,
}: {
  drop: Drop;
  onClose: () => void;
  onClaimed: (code: DropCode) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    function update() {
      const ms = new Date(drop.endsAt).getTime() - Date.now();
      if (ms <= 0) {
        setTimeLeft("Ended");
        return;
      }
      const min = Math.floor(ms / 60000);
      const sec = Math.floor((ms % 60000) / 1000);
      setTimeLeft(`${min}:${sec.toString().padStart(2, "0")}`);
    }
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [drop.endsAt]);

  function handleClaim() {
    setError(null);
    startTransition(async () => {
      const result = await claimDrop(drop.id);
      if (result.ok) {
        onClaimed(result.data);
      } else {
        setError(ERROR_MESSAGES[result.error] ?? ERROR_MESSAGES.unknown);
      }
    });
  }

  const spotsLeft = drop.cap - drop.claimedCount;
  const soldOut = spotsLeft <= 0;
  const ended = timeLeft === "Ended";
  const progress = drop.cap > 0 ? (drop.claimedCount / drop.cap) * 100 : 0;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center animate-fade-in">
      <div className="absolute inset-0 bg-nd-void/70" onClick={onClose} />
      <div className="relative w-full max-w-md bg-nd-eclipse rounded-t-3xl border-t border-nd-pulsar/30 p-6 pb-[calc(2rem+env(safe-area-inset-bottom))]">
        {/* F3: ⚡ NEW DROP header */}
        <div className="flex items-center gap-2 mb-4">
          <span className="nd-badge bg-nd-nova/15 border border-nd-nova/30 text-nd-nova">
            <Zap className="w-3.5 h-3.5" />
            NEW DROP
          </span>
        </div>

        <p className="nd-label text-white/40 mb-0.5">{drop.partnerName}</p>
        <h2 className="nd-h1 mb-4">{drop.title}</h2>

        {/* Progress bar */}
        <div className="mb-4">
          <div className="nd-progress">
            <div
              className="nd-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="nd-small">
              {soldOut ? "Sold out" : `${spotsLeft} of ${drop.cap} left`}
            </span>
            <span className="nd-small">ends in {timeLeft}</span>
          </div>
        </div>

        {error && (
          <p className="text-sm text-nd-danger mb-4">{error}</p>
        )}

        {soldOut ? (
          <button
            onClick={onClose}
            className="nd-btn nd-btn-ghost w-full"
          >
            Back to feed
          </button>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={handleClaim}
              disabled={isPending || ended}
              className="nd-btn nd-btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              {isPending ? "Claiming..." : "CLAIM NOW"}
            </button>
            <button
              onClick={onClose}
              className="nd-btn nd-btn-ghost px-6"
            >
              Later
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
