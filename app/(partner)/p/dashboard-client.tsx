"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Ticket, QrCode, LogOut, Zap } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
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
    <div className="nd-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="nd-h2 text-base">{drop.title}</span>
        <span className="nd-badge bg-nd-nova/15 border border-nd-nova text-nd-nova animate-pulse-pink">
          <Zap className="h-3 w-3" /> LIVE {remaining}
        </span>
      </div>
      <div>
        <div className="flex justify-between nd-small mb-1">
          <span>claimed {drop.claimedCount}/{drop.cap}</span>
          <span>redeemed {drop.redeemedCount}</span>
        </div>
        <div className="nd-progress">
          <div
            className="nd-progress-fill"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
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

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  return (
    <div className="flex flex-col gap-5 pt-6 pb-4">
      {/* Header: partner name + [+ Drop] */}
      <div className="flex items-center justify-between">
        <h1 className="nd-h1">{partnerName}</h1>
        <Link
          href="/p/compose"
          className={`nd-btn nd-btn-primary nd-btn-small ${
            dashboard.dropsLeftToday <= 0
              ? "pointer-events-none opacity-40"
              : ""
          }`}
        >
          <Plus className="h-4 w-4" /> Drop
        </Link>
      </div>

      {/* Drops left */}
      <p className="nd-small">
        {dashboard.dropsLeftToday > 0
          ? `${dashboard.dropsLeftToday} of 3 drops left today`
          : "You’ve used today’s 3 drops"}
      </p>

      {/* Live drops */}
      {liveDrops.map((d) => (
        <LiveDropCard key={d.id} drop={d} />
      ))}

      {/* Today stats */}
      <div className="space-y-3">
        <h2 className="nd-label text-white/50">Today</h2>
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Drops launched" value={`${dashboard.drops.length}`} />
          <StatBox label="Claims" value={`${totalClaims}`} />
          <StatBox label="Redeemed" value={`${totalRedeemed}`} />
          <StatBox
            label="Challenges done"
            value={`${dashboard.challengesDone}`}
          />
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col gap-3 mt-2">
        <Link
          href="/p/codes?tab=issue"
          className="nd-btn nd-btn-secondary w-full"
        >
          <Ticket className="h-5 w-5 text-nd-nova" />
          Issue challenge code
        </Link>
        <Link
          href="/p/codes?tab=redeem"
          className="nd-btn nd-btn-secondary w-full"
        >
          <QrCode className="h-5 w-5 text-nd-nova" />
          Redeem a code
        </Link>
      </div>

      {/* Sign out */}
      <button
        onClick={handleSignOut}
        className="mt-4 flex items-center justify-center gap-2 py-3 nd-small opacity-50 hover:opacity-80 transition-opacity"
      >
        <LogOut className="h-4 w-4" /> Sign out
      </button>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="nd-card p-4 text-center">
      <p className="nd-numeric text-2xl">{value}</p>
      <p className="nd-small text-[10px] mt-0.5">{label}</p>
    </div>
  );
}
