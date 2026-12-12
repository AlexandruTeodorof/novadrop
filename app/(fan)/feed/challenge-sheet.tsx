"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Target, Clock, Star, Loader2, CheckCircle2, Navigation, Ticket, AlertTriangle } from "lucide-react";
import { redeemChallengeCode } from "@/lib/server/actions";
import { QRScanButton } from "@/components/qr-scanner";
import type { Challenge } from "@/lib/contract";

export function ChallengeSheet({
  challenge,
  onClose,
  onComplete,
}: {
  challenge: Challenge;
  onClose: () => void;
  onComplete?: (points: number, tierChanged: boolean, newTier: string) => void;
}) {
  const router = useRouter();
  const [state, setState] = useState<"ready" | "active" | "done" | "redeemed">("ready");
  const [elapsed, setElapsed] = useState(0);
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [isPending, startTransition] = useTransition();
  const [redeemError, setRedeemError] = useState<string | null>(null);
  const [redeemResult, setRedeemResult] = useState<{ points: number; newTier: string; tierChanged: boolean } | null>(null);

  useEffect(() => {
    if (state !== "active") return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [state]);

  const targetSec = challenge.durationMin * 60;
  const progress = Math.min(100, (elapsed / targetSec) * 100);
  const remaining = Math.max(0, targetSec - elapsed);
  const min = Math.floor(remaining / 60);
  const sec = remaining % 60;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center animate-fade-in">
      <div className="absolute inset-0 bg-nd-void/70" onClick={onClose} />
      <div className="relative w-full max-w-md bg-nd-eclipse rounded-t-3xl border-t border-nd-gold/30 p-6 pb-[calc(2rem+env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-2 mb-4">
          <span className="nd-badge bg-nd-gold/15 border border-nd-gold/30 text-nd-gold">
            <Target className="w-3.5 h-3.5" />
            CHALLENGE
          </span>
          <span className="nd-badge bg-white/5 border border-white/10 text-white/50">
            +{challenge.points} pts
          </span>
        </div>

        <p className="nd-label text-white/40 mb-0.5">{challenge.partnerName}</p>
        <h2 className="nd-h1 mb-2">{challenge.title}</h2>
        <p className="text-sm text-white/60 mb-4 leading-relaxed">
          {challenge.description || `Complete this ${challenge.durationMin}-minute challenge at ${challenge.partnerName} to earn ${challenge.points} points!`}
        </p>

        <div className="flex items-center gap-4 mb-5 nd-small">
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-white/40" />
            {challenge.durationMin} min
          </span>
          <span className="flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-nd-gold" />
            {challenge.points} points
          </span>
          {challenge.spectatorCount > 0 && (
            <span className="text-white/30">
              {challenge.spectatorCount} doing this
            </span>
          )}
        </div>

        {state === "ready" && (
          <div className="space-y-3">
            {challenge.zone && (
              <button
                onClick={() => router.push(`/map?zone=${challenge.zone}&label=${encodeURIComponent(challenge.partnerName)}`)}
                className="nd-btn w-full flex items-center justify-center gap-2 bg-white/8 border border-white/15 text-white/80 hover:bg-white/12"
              >
                <Navigation className="w-4 h-4" />
                Navigate to {challenge.partnerName}
              </button>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setState("active")}
                className="nd-btn nd-btn-primary flex-1 bg-nd-gold hover:bg-nd-gold/90 border-nd-gold"
              >
                START CHALLENGE
              </button>
              <button onClick={onClose} className="nd-btn nd-btn-ghost px-6">
                Later
              </button>
            </div>
          </div>
        )}

        {state === "active" && (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="nd-small text-nd-gold font-medium">In progress...</span>
                <span className="nd-numeric text-sm text-white/70">
                  {min}:{sec.toString().padStart(2, "0")}
                </span>
              </div>
              <div className="nd-progress">
                <div
                  className="h-full rounded-full bg-nd-gold transition-all duration-1000"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            {challenge.zone ? (
              <button
                onClick={() => router.push(`/map?zone=${challenge.zone}&label=${encodeURIComponent(challenge.partnerName)}`)}
                className="w-full flex items-center justify-center gap-2 text-xs text-nd-nova hover:text-nd-nova/80 transition-colors py-2"
              >
                <Navigation className="w-3 h-3" />
                Navigate to {challenge.partnerName}
              </button>
            ) : (
              <p className="text-xs text-white/40 text-center">
                Go to {challenge.partnerName} and ask the staff to scan your code when done
              </p>
            )}
            <button
              onClick={() => setState("done")}
              className="nd-btn nd-btn-primary w-full bg-nd-gold hover:bg-nd-gold/90 border-nd-gold flex items-center justify-center gap-2"
            >
              <Ticket className="w-4 h-4" />
              I HAVE A CODE
            </button>
          </div>
        )}

        {state === "done" && (
          <div className="space-y-4">
            <p className="text-sm text-white/60 text-center">
              Enter the code from {challenge.partnerName}
            </p>

            <div className="flex items-center justify-center gap-1">
              {digits.map((d, i) => (
                <div key={i} className="flex items-center">
                  <input
                    ref={(el) => { inputRefs.current[i] = el; }}
                    type="text"
                    inputMode="text"
                    maxLength={1}
                    value={d}
                    onChange={(e) => {
                      const char = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(-1);
                      const next = [...digits];
                      next[i] = char;
                      setDigits(next);
                      setRedeemError(null);
                      if (char && i < 5) inputRefs.current[i + 1]?.focus();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Backspace" && !digits[i] && i > 0) {
                        inputRefs.current[i - 1]?.focus();
                      }
                    }}
                    className="nd-code-input"
                  />
                  {i === 2 && (
                    <span className="text-2xl text-white/30 mx-1.5 font-bold">-</span>
                  )}
                </div>
              ))}
            </div>

            <button
              disabled={isPending || digits.join("").length < 6}
              onClick={() => {
                const codeStr = digits.slice(0, 3).join("") + "-" + digits.slice(3).join("");
                setRedeemError(null);
                startTransition(async () => {
                  const res = await redeemChallengeCode(codeStr);
                  if (res.ok) {
                    setRedeemResult(res.data);
                    setState("redeemed");
                    onComplete?.(res.data.points, res.data.tierChanged, res.data.newTier);
                  } else {
                    const msgs: Record<string, string> = {
                      invalid: "Invalid code. Check and try again.",
                      expired: "Code expired",
                      already_used: "Code already used",
                      too_many_tries: "Too many tries, wait a moment",
                    };
                    setRedeemError(msgs[res.error] ?? "Something went wrong");
                  }
                });
              }}
              className="nd-btn nd-btn-primary w-full bg-nd-gold hover:bg-nd-gold/90 border-nd-gold"
            >
              {isPending ? "Checking..." : "REDEEM CODE"}
            </button>

            <QRScanButton
              onScan={(code) => {
                const chars = code.replace("-", "").split("");
                setDigits(chars.slice(0, 6).map((c) => c.toUpperCase()));
              }}
            />

            {redeemError && (
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-nd-danger shrink-0" />
                <p className="text-sm text-nd-danger">{redeemError}</p>
              </div>
            )}

            <button onClick={() => setState("active")} className="nd-btn nd-btn-ghost w-full text-sm">
              Back
            </button>
          </div>
        )}

        {state === "redeemed" && redeemResult && (
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-nd-gold/20 border-2 border-nd-gold flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-nd-gold" />
              </div>
            </div>
            <div>
              <p className="text-lg font-bold text-nd-gold">Challenge Complete!</p>
              {redeemResult.tierChanged && (
                <p className="nd-small mt-1 text-nd-gold">
                  New tier: {redeemResult.newTier}!
                </p>
              )}
            </div>
            <p className="nd-display text-[36px] text-nd-gold">+{redeemResult.points} pts</p>
            <button onClick={onClose} className="nd-btn nd-btn-ghost w-full">
              Back to feed
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
