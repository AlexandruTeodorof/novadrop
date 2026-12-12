"use client";

import { useState, useRef, useTransition } from "react";
import { Check, AlertTriangle, Ticket, Trophy } from "lucide-react";
import { redeemChallengeCode, getMyCodes } from "@/lib/server/actions";
import { QRCode } from "@/components/qr-code";
import { QRScanButton } from "@/components/qr-scanner";
import type {
  DropCode,
  ChallengeCode,
  RedeemChallengeCodeReason,
} from "@/lib/contract";

const CODE_ERROR_MESSAGES: Record<RedeemChallengeCodeReason, string> = {
  invalid: "That code doesn't match. Check it and try again.",
  expired: "Code expired / used",
  already_used: "Code expired / used",
  too_many_tries: "Too many tries, wait",
  unknown: "Something went wrong. Try again.",
};

export function CodesClient({
  initialCodes,
}: {
  initialCodes: { dropCodes: DropCode[]; challengeCodes: ChallengeCode[] };
}) {
  const [codes, setCodes] = useState(initialCodes);
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    points: number;
    newTier: string;
    tierChanged: boolean;
  } | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  function handleDigitChange(index: number, value: string) {
    const char = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(-1);
    const next = [...digits];
    next[index] = char;
    setDigits(next);
    setError(null);
    setSuccess(null);

    if (char && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handleRedeem() {
    const codeStr = digits.slice(0, 3).join("") + "-" + digits.slice(3).join("");
    if (codeStr.replace("-", "").length < 6) {
      setError("Enter all 6 characters");
      return;
    }

    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const result = await redeemChallengeCode(codeStr);
      if (result.ok) {
        setSuccess({
          points: result.data.points,
          newTier: result.data.newTier,
          tierChanged: result.data.tierChanged,
        });
        setDigits(["", "", "", "", "", ""]);
        const refreshed = await getMyCodes();
        if (refreshed.ok) setCodes(refreshed.data);
      } else {
        setError(
          CODE_ERROR_MESSAGES[result.error] ?? CODE_ERROR_MESSAGES.unknown,
        );
      }
    });
  }

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Bucharest",
    });
  }

  return (
    <div className="px-4 pt-6 pb-4 space-y-6">
      {/* F5: Code entry */}
      <div>
        <h2 className="nd-h2 mb-1">Finished a challenge?</h2>
        <p className="nd-small mb-5">
          Ask the partner for a code.
        </p>

        {/* 3+3 code input */}
        <div className="flex items-center justify-center gap-1 mb-5">
          {digits.map((d, i) => (
            <div key={i} className="flex items-center">
              <input
                ref={(el) => { inputRefs.current[i] = el; }}
                type="text"
                inputMode="text"
                maxLength={1}
                value={d}
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className="nd-code-input"
              />
              {i === 2 && (
                <span className="text-2xl text-white/30 mx-1.5 font-bold">
                  -
                </span>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={handleRedeem}
          disabled={isPending || digits.join("").length < 6}
          className="nd-btn nd-btn-primary w-full"
        >
          {isPending ? "Checking..." : "REDEEM"}
        </button>

        <QRScanButton
          onScan={(code) => {
            const chars = code.replace("-", "").split("");
            setDigits(chars.slice(0, 6).map((c) => c.toUpperCase()));
          }}
        />

        {/* Success message */}
        {success && (
          <div className="flex items-center gap-2 mt-4">
            <Check className="w-5 h-5 text-nd-success shrink-0" />
            <p className="text-sm text-nd-success font-medium">
              +{success.points} pts
              {success.tierChanged &&
                ` → ${success.points} (${success.newTier.charAt(0).toUpperCase() + success.newTier.slice(1)}!)`}
            </p>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="flex items-center gap-2 mt-4">
            <AlertTriangle className="w-5 h-5 text-nd-danger shrink-0" />
            <p className="text-sm text-nd-danger">{error}</p>
          </div>
        )}
      </div>

      {/* My codes list */}
      {(codes.dropCodes.length > 0 || codes.challengeCodes.length > 0) && (
        <section>
          <h2 className="nd-label text-white/60 mb-3">
            My Codes
          </h2>

          {/* Drop codes */}
          {codes.dropCodes.map((c) => (
            <div
              key={c.id}
              className="nd-card p-4 mb-2"
            >
              <div className="flex items-center gap-2 mb-1">
                <Ticket className="w-4 h-4 text-nd-nova" />
                <span className="nd-label text-white/40">Deal</span>
                {c.usedAt ? (
                  <span className="text-xs text-nd-success ml-auto">
                    Used. Enjoy!
                  </span>
                ) : null}
              </div>
              <p className="text-sm font-semibold">{c.drop.title}</p>
              <p className="nd-small text-xs">
                {c.drop.partnerName} · {formatTime(c.issuedAt)}
              </p>
              {!c.usedAt && (
                <>
                  <div className="flex justify-center mt-3">
                    <QRCode value={c.code} size={120} />
                  </div>
                  <p className="nd-code text-nd-nova mt-2 text-[28px]">
                    {c.code}
                  </p>
                </>
              )}
            </div>
          ))}

          {/* Challenge codes */}
          {codes.challengeCodes.map((c) => (
            <div
              key={c.id}
              className="nd-card p-4 mb-2"
            >
              <div className="flex items-center gap-2 mb-1">
                <Trophy className="w-4 h-4 text-nd-gold" />
                <span className="nd-label text-nd-gold">
                  Challenge
                </span>
                {c.usedAt && (
                  <span className="text-xs text-nd-success ml-auto">
                    Completed
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold">{c.challenge.title}</p>
              <p className="nd-small text-xs">
                {c.challenge.partnerName} · +{c.challenge.points} pts
              </p>
            </div>
          ))}
        </section>
      )}

      {/* Footer */}
      <p className="nd-small opacity-50 text-center pt-2">
        Demo — fictional partners and artists
      </p>
    </div>
  );
}
