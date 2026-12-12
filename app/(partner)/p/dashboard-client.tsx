"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { LogOut, Zap, Loader2, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getPartnerPulse } from "@/lib/server/actions";
import type { PartnerDashboard, Drop } from "@/lib/contract";

function LiveDropCard({ drop }: { drop: Drop & { redeemedCount: number } }) {
  const [remaining, setRemaining] = useState("");
  const endsAt = new Date(drop.endsAt).getTime();

  useEffect(() => {
    const tick = () => {
      const diff = endsAt - Date.now();
      if (diff <= 0) {
        setRemaining("Ended");
        return;
      }
      const m = Math.floor(diff / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setRemaining(`${m}:${s.toString().padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  const pct =
    drop.cap > 0 ? Math.round((drop.claimedCount / drop.cap) * 100) : 0;

  return (
    <div className="nd-card border-2 border-nd-pulsar p-5 space-y-3">
      <div className="flex items-center justify-between">
        <span className="nd-label text-xs text-green-400 tracking-widest">
          LIVE NOW
        </span>
        <span className="nd-numeric text-sm text-white/70">
          {remaining} left
        </span>
      </div>

      <h3 className="text-lg font-semibold">{drop.title}</h3>

      <div className="flex items-baseline gap-3">
        <span className="nd-display text-[48px] leading-none tracking-tight">
          {drop.claimedCount} OF {drop.cap}
        </span>
        <span className="nd-small text-white/50 text-base">claimed</span>
      </div>

      <div className="nd-progress">
        <div className="nd-progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <p className="text-sm font-medium text-green-400">
        {drop.redeemedCount} redeemed at the counter
      </p>
    </div>
  );
}

function PulseSection() {
  const [pulse, setPulse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div>
      {pulse ? (
        <div className="nd-card border border-nd-purple/30 bg-nd-purple/5 p-4">
          <div className="flex items-start gap-3">
            <Zap className="w-5 h-5 text-nd-purple shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="nd-label text-xs text-nd-purple mb-1">AI INSIGHT</p>
              <p className="text-sm text-white leading-relaxed">{pulse}</p>
            </div>
          </div>
          <button
            onClick={() => setPulse(null)}
            className="nd-btn nd-btn-ghost nd-btn-small w-full mt-3 text-xs"
          >
            Dismiss
          </button>
        </div>
      ) : (
        <button
          onClick={async () => {
            setLoading(true);
            try {
              const r = await getPartnerPulse();
              setPulse(r.ok ? r.data : "AI is not available right now.");
            } catch {
              setPulse("Could not reach AI. Try again in a moment.");
            }
            setLoading(false);
          }}
          disabled={loading}
          className="nd-btn nd-btn-ghost w-full flex items-center justify-center gap-2 border border-nd-purple/20 bg-nd-purple/5"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 text-nd-purple animate-spin" />
          ) : (
            <Zap className="w-4 h-4 text-nd-purple" />
          )}
          <span className="text-sm text-nd-purple font-medium">
            {loading ? "Analyzing..." : "My Event Pulse"}
          </span>
        </button>
      )}
    </div>
  );
}

export function DashboardClient({
  partnerName,
  dashboard,
}: {
  partnerName: string;
  dashboard: PartnerDashboard;
}) {
  const router = useRouter();

  const liveDrops = dashboard.drops.filter(
    (d) => new Date(d.endsAt) > new Date(),
  );
  const totalClaims = dashboard.drops.reduce(
    (s, d) => s + d.claimedCount,
    0,
  );
  const totalRedeemed = dashboard.drops.reduce(
    (s, d) => s + d.redeemedCount,
    0,
  );

  const [signingOut, setSigningOut] = useState(false);
  const handleSignOut = async () => {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  return (
    <div className="flex flex-col gap-6 pt-6 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Image
            src="/brand/novadrop-symbol_gradient.png"
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 shrink-0"
          />
          <h1 className="nd-h1 text-xl">{partnerName}</h1>
        </div>
        <span className="nd-small font-semibold text-white/60">Partner</span>
      </div>

      {/* Live drops */}
      {liveDrops.map((d) => (
        <LiveDropCard key={d.id} drop={d} />
      ))}

      {/* TODAY stats */}
      <div>
        <h2 className="nd-label text-white/50 mb-4">TODAY</h2>
        <div className="grid grid-cols-2 gap-y-5 gap-x-4">
          <div>
            <p className="nd-display text-[36px] leading-none">
              {dashboard.dropsLeftToday}{" "}
              <span className="text-[24px] text-white/50">of 3</span>
            </p>
            <p className="nd-small mt-1">drops left</p>
          </div>
          <div>
            <p className="nd-display text-[36px] leading-none">{totalClaims}</p>
            <p className="nd-small mt-1">claims</p>
          </div>
          <div>
            <p className="nd-display text-[36px] leading-none">
              {totalRedeemed}
            </p>
            <p className="nd-small mt-1">redeemed</p>
          </div>
          <div>
            <p className="nd-display text-[36px] leading-none">
              {dashboard.challengesDone}
            </p>
            <p className="nd-small mt-1">challenges done</p>
          </div>
        </div>
      </div>

      {/* AI Advisor */}
      <PulseSection />

      {/* Action buttons */}
      <div className="flex flex-col gap-3 mt-2">
        <Link
          href="/p/compose"
          className={`nd-btn nd-btn-primary w-full text-base ${
            dashboard.dropsLeftToday <= 0
              ? "pointer-events-none opacity-40"
              : ""
          }`}
        >
          New live drop
        </Link>
        <Link
          href="/p/codes?tab=redeem"
          className="nd-btn nd-btn-secondary w-full text-base"
        >
          Redeem a code
        </Link>
        <Link
          href="/p/codes?tab=issue"
          className="nd-btn nd-btn-secondary w-full text-base"
        >
          Issue challenge code
        </Link>
        <Link
          href="/venue"
          className="nd-btn nd-btn-ghost w-full text-base flex items-center justify-center gap-2"
        >
          <MapPin className="w-4 h-4" />
          View venue
        </Link>
      </div>

      {/* Sign out */}
      <button
        onClick={handleSignOut}
        disabled={signingOut}
        className="flex items-center justify-center gap-2 py-3 nd-small opacity-50 hover:opacity-80 transition-opacity disabled:opacity-30"
      >
        {signingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
        {signingOut ? "Signing out..." : "Sign out"}
      </button>

    </div>
  );
}
