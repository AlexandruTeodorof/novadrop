"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Navigation } from "lucide-react";
import { giveUpDeal } from "@/lib/server/actions";
import { QRCode } from "@/components/qr-code";
import type { DropCode } from "@/lib/contract";

export function ClaimedModal({
  code,
  onClose,
}: {
  code: DropCode;
  onClose: () => void;
}) {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const validUntil = new Date(code.expiresAt).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Bucharest",
  });

  function handleGiveUp() {
    startTransition(async () => {
      await giveUpDeal(code.id);
      onClose();
    });
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center animate-fade-in">
      <div className="absolute inset-0 bg-nd-void/80" onClick={onClose} />
      <div className="relative w-full max-w-sm mx-4 nd-card p-6 text-center">
        {/* F4: ✅ You got it */}
        <div className="w-12 h-12 rounded-full bg-nd-nova/20 flex items-center justify-center mx-auto mb-3">
          <Check className="w-6 h-6 text-nd-nova" />
        </div>

        <h2 className="nd-h2 mb-1">You got it</h2>
        <p className="nd-small mb-5">
          {code.drop.partnerName} {code.drop.title}
        </p>

        {/* Code display — F4: large code */}
        {code.usedAt ? (
          <div className="bg-nd-eclipse border border-nd-pulsar/20 rounded-2xl p-5 mb-4">
            <p className="text-lg font-semibold text-nd-success">
              Used. Enjoy!
            </p>
          </div>
        ) : (
          <div className="bg-nd-eclipse border border-nd-pulsar/20 rounded-2xl p-5 mb-4">
            <div className="flex justify-center mb-3">
              <QRCode value={code.code} size={140} />
            </div>
            <p className="nd-code text-nd-nova">
              {code.code}
            </p>
            <p className="nd-small mt-2">
              Show this at the counter
            </p>
            <p className="nd-small">
              valid until {validUntil}
            </p>
          </div>
        )}

        {!code.usedAt && code.drop.zone && (
          <button
            onClick={() => router.push(`/map?zone=${code.drop.zone}&label=${encodeURIComponent(code.drop.partnerName)}`)}
            className="nd-btn nd-btn-primary w-full flex items-center justify-center gap-2 mb-3"
          >
            <Navigation className="w-4 h-4" />
            Navigate to {code.drop.partnerName}
          </button>
        )}

        {/* Give up my spot — F4b */}
        {!code.usedAt && !showConfirm && (
          <button
            onClick={() => setShowConfirm(true)}
            className="text-sm text-white/30 hover:text-white/50 transition-colors mb-3"
          >
            Give up my spot
          </button>
        )}

        {showConfirm && (
          <div className="bg-nd-danger/10 border border-nd-danger/20 rounded-xl p-4 mb-3">
            <p className="text-sm text-nd-danger mb-3">
              Give up your spot? Someone else can take it.
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleGiveUp}
                disabled={isPending}
                className="flex-1 h-10 rounded-full bg-nd-danger/20 text-nd-danger text-sm font-medium disabled:opacity-50"
              >
                {isPending ? "..." : "Give up"}
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 h-10 rounded-full bg-nd-meteor text-white/60 text-sm"
              >
                Keep it
              </button>
            </div>
          </div>
        )}

        <button
          onClick={onClose}
          className="nd-btn nd-btn-ghost w-full"
        >
          Back to feed
        </button>
      </div>
    </div>
  );
}
