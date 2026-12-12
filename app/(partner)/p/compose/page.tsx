"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronDown, Users, Rocket, Sparkles } from "lucide-react";
import Link from "next/link";
import {
  getPartnerDashboard,
  getAudienceCount,
  launchDrop,
  composeDropTitle,
} from "@/lib/server/actions";
import type { InterestTag, TierName } from "@/lib/contract";

const FREE_MIN_OPTIONS = [15, 30, 45, 60] as const;
const DURATION_OPTIONS = [15, 30, 45, 60] as const;
const INTEREST_OPTIONS: { value: InterestTag | "any"; label: string }[] = [
  { value: "any", label: "Any" },
  { value: "music", label: "Music" },
  { value: "food", label: "Food" },
  { value: "family", label: "Family" },
  { value: "friends", label: "Friends" },
];
const TIER_OPTIONS: { value: TierName; label: string }[] = [
  { value: "bronze", label: "Bronze (everyone)" },
  { value: "silver", label: "Silver and up" },
  { value: "gold", label: "Gold only" },
];

export default function ComposePage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [capStr, setCapStr] = useState("8");
  const [type, setType] = useState<"deal" | "perk">("deal");
  const [freeMin, setFreeMin] = useState(45);
  const [interest, setInterest] = useState<InterestTag | "any">("any");
  const [minTier, setMinTier] = useState<TierName>("bronze");
  const [durationMin, setDurationMin] = useState(45);
  const [audience, setAudience] = useState<number | null>(null);
  const [dropsLeft, setDropsLeft] = useState(3);
  const [launching, setLaunching] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [aiSuggesting, setAiSuggesting] = useState(false);

  const handleAiTitle = async () => {
    if (aiSuggesting) return;
    const input = title.trim() || "pizza deal for hungry fans";
    setAiSuggesting(true);
    try {
      const res = await composeDropTitle(input);
      if (res.ok && res.data) setTitle(res.data.slice(0, 40));
    } catch { /* ignore */ }
    setAiSuggesting(false);
  };

  useEffect(() => {
    getPartnerDashboard().then((res) => {
      if (res.ok) setDropsLeft(res.data.dropsLeftToday);
    });
  }, []);

  useEffect(() => {
    if (durationMin > freeMin) {
      setDurationMin(freeMin);
    }
  }, [freeMin, durationMin]);

  const fetchAudience = useCallback(async () => {
    if (type === "perk") {
      setAudience(null);
      return;
    }
    const res = await getAudienceCount({
      targetFreeMin: freeMin,
      targetTag: interest === "any" ? null : interest,
      minTier,
    });
    if (res.ok) setAudience(res.data);
  }, [type, freeMin, interest, minTier]);

  useEffect(() => {
    fetchAudience();
    const id = setInterval(fetchAudience, 5000);
    return () => clearInterval(id);
  }, [fetchAudience]);

  const cap = Math.max(1, Math.min(500, Number(capStr) || 1));

  const handleLaunch = async () => {
    setLaunching(true);
    const res = await launchDrop({
      title: title.trim(),
      cap,
      minTier: type === "perk" ? "bronze" : minTier,
      targetTag:
        type === "perk" ? null : interest === "any" ? null : interest,
      targetFreeMin: type === "perk" ? 0 : freeMin,
      durationMin: type === "perk" ? 0 : durationMin,
      type,
    });
    setLaunching(false);
    if (res.ok) {
      router.push("/p");
    } else {
      alert(
        res.error === "limit_reached"
          ? "You’ve used today’s 3 drops."
          : "Launch failed. Try again.",
      );
    }
  };

  const titleValid = title.trim().length >= 3 && title.trim().length <= 40;
  const capValid = cap >= 1 && cap <= 500;
  const canLaunch =
    titleValid &&
    capValid &&
    dropsLeft > 0 &&
    (type === "perk" || (audience !== null && audience > 0));

  return (
    <div className="flex flex-col gap-5 pt-6 pb-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/p"
          className="text-white/40 hover:text-white/70 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center -ml-2"
        >
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <h1 className="nd-h1">New Live Drop</h1>
      </div>

      {/* Drops left notice */}
      {dropsLeft <= 0 ? (
        <div className="nd-card border-nd-danger/20 bg-nd-danger/10 p-3 text-center">
          <p className="nd-small text-nd-danger">
            You&apos;ve used today&apos;s 3 drops
          </p>
        </div>
      ) : (
        <p className="nd-small">
          {dropsLeft} of 3 drops left today
        </p>
      )}

      {/* Offer */}
      <div>
        <label className="nd-small mb-1.5 block">
          Offer
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value.slice(0, 40))}
            placeholder="1+1 on all pizzas"
            className="nd-input flex-1"
          />
          <button
            onClick={handleAiTitle}
            disabled={aiSuggesting}
            className="nd-btn px-3 shrink-0 text-nd-purple border-nd-purple/30 hover:bg-nd-purple/10 disabled:opacity-50"
            title="AI suggest a title"
          >
            <Sparkles className="w-4 h-4" />
          </button>
        </div>
        <p className="mt-1 text-right nd-small text-xs opacity-50">
          {title.length}/40
        </p>
      </div>

      {/* Spots */}
      <div>
        <label className="nd-small mb-1.5 block">
          Fans who can claim
        </label>
        <input
          type="number"
          value={capStr}
          onChange={(e) => setCapStr(e.target.value)}
          onBlur={() => setCapStr(String(cap))}
          min={1}
          max={500}
          className="nd-input !w-24"
        />
      </div>

      {/* Type toggle */}
      <div className="flex gap-2">
        {(["deal", "perk"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`nd-chip ${type === t ? "nd-chip-active" : ""}`}
          >
            {t === "deal" ? "Deal" : "Perk"}
          </button>
        ))}
      </div>

      {/* WHO section — only for deals */}
      {type === "deal" && (
        <div className="nd-card p-4 flex flex-col gap-4">
          <p className="nd-label text-white/40">Who</p>

          {/* Free time */}
          <div>
            <label className="nd-small mb-1.5 block">
              Free time
            </label>
            <div className="grid grid-cols-4 gap-2">
              {FREE_MIN_OPTIONS.map((m) => (
                <button
                  key={m}
                  onClick={() => setFreeMin(m)}
                  className={`nd-chip ${freeMin === m ? "nd-chip-active" : ""}`}
                >
                  {m}+
                </button>
              ))}
            </div>
            <p className="mt-1 nd-small text-xs opacity-50">
              before their next show
            </p>
          </div>

          {/* Interest */}
          <div>
            <label className="nd-small mb-1.5 block">
              Interest
            </label>
            <div className="relative">
              <select
                value={interest}
                onChange={(e) =>
                  setInterest(e.target.value as InterestTag | "any")
                }
                className="nd-input appearance-none pr-10"
              >
                {INTEREST_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 pointer-events-none" />
            </div>
          </div>

          {/* Min tier */}
          <div>
            <label className="nd-small mb-1.5 block">
              Min tier
            </label>
            <div className="relative">
              <select
                value={minTier}
                onChange={(e) => setMinTier(e.target.value as TierName)}
                className="nd-input appearance-none pr-10"
              >
                {TIER_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 pointer-events-none" />
            </div>
          </div>
        </div>
      )}

      {/* AUDIENCE COUNT — the biggest thing on screen (deals only) */}
      {type === "deal" && (
        <div className="nd-card border-nd-pulsar/20 bg-nd-nova/5 py-8 px-6 text-center">
          <Users className="h-8 w-8 text-nd-nova mx-auto mb-2" />
          <p className="nd-display text-5xl text-white">
            {audience === null ? "—" : audience}
          </p>
          <p className="nd-small mt-1">
            {audience === 0
              ? "No one’s free that long right now"
              : "fans free right now"}
          </p>
          <p className="nd-small text-xs opacity-50 mt-1">
            updates as you change
          </p>
        </div>
      )}

      {/* Duration — deals only */}
      {type === "deal" && (
        <div>
          <label className="nd-small mb-1.5 block">
            Duration
          </label>
          <div className="grid grid-cols-4 gap-2">
            {DURATION_OPTIONS.map((d) => {
              const disabled = d > freeMin;
              return (
                <button
                  key={d}
                  disabled={disabled}
                  onClick={() => setDurationMin(d)}
                  className={`nd-chip ${
                    durationMin === d && !disabled
                      ? "nd-chip-active"
                      : disabled
                        ? "opacity-20 cursor-not-allowed"
                        : ""
                  }`}
                >
                  {d}m
                </button>
              );
            })}
          </div>
          <p className="mt-1 nd-small text-xs opacity-70">
            Runs {durationMin} min (max = {freeMin})
          </p>
        </div>
      )}

      {type === "perk" && (
        <p className="nd-small">
          Perks last until the end of the festival day.
        </p>
      )}

      {/* Launch button */}
      <button
        disabled={!canLaunch || launching || dropsLeft <= 0}
        onClick={() => setShowConfirm(true)}
        className="nd-btn nd-btn-primary w-full mt-2"
      >
        <Rocket className="h-5 w-5" />
        {launching ? "Launching…" : "LAUNCH"}
      </button>

      {/* Confirmation dialog */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-nd-void/70 p-6">
          <div className="nd-card w-full max-w-sm p-6 space-y-4">
            <p className="nd-h2 text-center">
              {type === "perk" ? "Launch perk?" : `Launch to ${audience ?? 0} fans?`}
            </p>
            <p className="nd-small text-center">
              Uses 1 of your {dropsLeft} drops today
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowConfirm(false);
                  handleLaunch();
                }}
                disabled={launching}
                className="nd-btn nd-btn-primary flex-1"
              >
                {launching ? "Launching…" : "Launch"}
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="nd-btn nd-btn-ghost flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
