"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { LogOut, Sparkles, Loader2, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getAiAdvisorSuggestion } from "@/lib/server/actions";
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

function AdvisorSection() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!question.trim() || loading) return;
    setLoading(true);
    setAnswer(null);
    try {
      const res = await getAiAdvisorSuggestion(question.trim());
      setAnswer(res.ok ? res.data : "AI unavailable right now.");
    } catch {
      setAnswer("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="nd-card p-4 space-y-3">
      <div className="nd-label text-nd-purple flex items-center gap-2">
        <Sparkles className="w-4 h-4" />
        AI ADVISOR
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAsk()}
          placeholder="When should I launch my next drop?"
          className="nd-input flex-1 text-sm"
        />
        <button
          onClick={handleAsk}
          disabled={loading || !question.trim()}
          className="nd-btn nd-btn-primary px-4 text-sm shrink-0 disabled:opacity-50 flex items-center gap-1.5"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
          {loading ? "Thinking" : "Ask"}
        </button>
      </div>
      {answer && (
        <div className="nd-card bg-nd-eclipse p-3 text-sm nd-body text-white/80 animate-fade-in">
          <span className="nd-label text-[10px] text-nd-purple block mb-1">AI-SUGGESTED</span>
          {answer}
        </div>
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
      <AdvisorSection />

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
