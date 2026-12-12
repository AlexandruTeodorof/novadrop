"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Star,
  Music,
  Utensils,
  Users,
  Heart,
  ArrowLeft,
  Sparkles,
  LogOut,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { saveOnboarding, getFeed } from "@/lib/server/actions";
import { TIER_THRESHOLDS, FOOD_SUBCATEGORIES, hasFoodInterest } from "@/lib/contract";
import type { FanProfile, FestivalDay, FoodSubcategory } from "@/lib/contract";

const SIMPLE_INTERESTS = [
  { tag: "music", label: "Music", Icon: Music },
  { tag: "family", label: "Family", Icon: Users },
  { tag: "friends", label: "Friends", Icon: Heart },
];

const TIER_COLORS: Record<string, string> = {
  bronze: "text-orange-400",
  silver: "text-white/80",
  gold: "text-nd-gold",
};

function nextTierInfo(tier: string, points: number) {
  if (tier === "gold") return null;
  const target = tier === "bronze" ? TIER_THRESHOLDS.silver : TIER_THRESHOLDS.gold;
  const nextName = tier === "bronze" ? "Silver" : "Gold";
  return { target, nextName, remaining: target - points };
}

export function ProfileClient({ fan }: { fan: FanProfile }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [nickname, setNickname] = useState(fan.nickname);
  const [interests, setInterests] = useState<string[]>(fan.interests);
  const [foodOpen, setFoodOpen] = useState(false);
  const [selectedShows, setSelectedShows] = useState<string[]>(fan.pickedShowIds);
  const [schedule, setSchedule] = useState<FestivalDay[]>([]);
  const [activeDay, setActiveDay] = useState("");

  const hasFoodSubs = hasFoodInterest(interests);

  async function startEditing() {
    const feed = await getFeed();
    if (feed.ok) {
      setSchedule(feed.data.schedule);
      if (feed.data.schedule.length > 0) {
        setActiveDay(feed.data.schedule[0].date);
      }
    }
    setEditing(true);
  }

  function toggleSimple(tag: string) {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  function toggleFoodSub(sub: FoodSubcategory) {
    const full = `food:${sub}`;
    setInterests((prev) =>
      prev.includes(full) ? prev.filter((t) => t !== full) : [...prev, full],
    );
  }

  function toggleShow(id: string) {
    setSelectedShows((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  }

  function handleSave() {
    startTransition(async () => {
      await saveOnboarding({
        nickname: nickname.trim() || "Fan",
        interests,
        showIds: selectedShows,
      });
      setEditing(false);
      router.refresh();
    });
  }

  const tierInfo = nextTierInfo(fan.tier, fan.points);
  const tierBase = fan.tier === "bronze" ? 0 : TIER_THRESHOLDS.silver;
  const progress = tierInfo
    ? ((fan.points - tierBase) / (tierInfo.target - tierBase)) * 100
    : 100;

  // --- Edit view (reuses F1 layout) ---
  if (editing) {
    const dayShows =
      schedule.find((d) => d.date === activeDay)?.shows ?? [];

    return (
      <div className="px-4 pt-6 pb-4">
        <button
          onClick={() => setEditing(false)}
          className="flex items-center gap-1 nd-small mb-4 min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <h2 className="nd-h1 mb-5">Edit interests &amp; shows</h2>

        <div className="space-y-5">
          <div>
            <label className="block nd-small mb-1">Nickname</label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={20}
              className="nd-input"
            />
          </div>

          <div>
            <label className="block nd-small mb-2">Interests</label>
            <div className="flex flex-wrap gap-2">
              {SIMPLE_INTERESTS.map(({ tag, label, Icon }) => {
                const active = interests.includes(tag);
                return (
                  <button
                    key={tag}
                    onClick={() => toggleSimple(tag)}
                    className={`nd-chip gap-2 ${active ? "nd-chip-active" : ""}`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                );
              })}
              <button
                onClick={() => setFoodOpen((p) => !p)}
                className={`nd-chip gap-2 ${hasFoodSubs ? "nd-chip-active" : ""}`}
              >
                <Utensils className="w-4 h-4" />
                Food
                {foodOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            </div>

            <div className={`overflow-hidden transition-all duration-200 ${foodOpen ? "max-h-40 mt-2" : "max-h-0"}`}>
              <div className="flex flex-wrap gap-2 pl-2 border-l-2 border-nd-nova/30">
                {FOOD_SUBCATEGORIES.map(({ tag, label }) => {
                  const active = interests.includes(`food:${tag}`);
                  return (
                    <button
                      key={tag}
                      onClick={() => toggleFoodSub(tag)}
                      className={`nd-chip text-xs ${active ? "nd-chip-active" : ""}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {schedule.length > 0 && (
            <div>
              <label className="block nd-small mb-2">Shows</label>
              <div className="flex gap-2 mb-3 overflow-x-auto pb-1 no-scrollbar">
                {schedule.map((day) => {
                  const d = new Date(day.date + "T12:00:00");
                  const label = d.toLocaleDateString("en-GB", {
                    weekday: "short",
                    day: "numeric",
                    timeZone: "Europe/Bucharest",
                  });
                  return (
                    <button
                      key={day.date}
                      onClick={() => setActiveDay(day.date)}
                      className={`nd-chip whitespace-nowrap ${
                        activeDay === day.date ? "nd-chip-active" : ""
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {dayShows.map((show) => {
                  const checked = selectedShows.includes(show.id);
                  const time = new Date(show.startsAt).toLocaleTimeString(
                    "en-GB",
                    { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Bucharest" },
                  );
                  return (
                    <button
                      key={show.id}
                      onClick={() => toggleShow(show.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-3xl text-left min-h-[44px] ${
                        checked
                          ? "bg-nd-nova/10 border border-nd-nova/40"
                          : "bg-nd-eclipse border border-nd-meteor"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                          checked
                            ? "bg-nd-nova border-nd-nova"
                            : "border-white/30"
                        }`}
                      >
                        {checked && (
                          <svg
                            className="w-3 h-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={3}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">
                          {show.artistName}
                        </div>
                        <div className="text-xs text-white/40">
                          {show.stage} · {time}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            onClick={handleSave}
            disabled={isPending}
            className="nd-btn nd-btn-primary w-full"
          >
            {isPending ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    );
  }

  // --- F8 wireframe profile view ---
  return (
    <div className="px-4 pt-6 pb-4 space-y-5">
      {/* Name */}
      <h1 className="nd-h1">{fan.nickname}</h1>

      {/* Tier + points */}
      <p className={`nd-label ${TIER_COLORS[fan.tier]}`}>
        {fan.tier.toUpperCase()} · {fan.points} pts
      </p>

      {/* Progress bar */}
      {tierInfo ? (
        <div>
          <div className="nd-progress">
            <div
              className="nd-progress-fill"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          <p className="nd-small text-xs mt-1.5">
            {tierInfo.remaining} pts to {tierInfo.nextName}
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-nd-gold" />
          <p className="text-sm font-semibold text-nd-gold">Gold fan</p>
        </div>
      )}

      {/* Stats row */}
      <div className="flex gap-6 py-2">
        <div className="text-center">
          <p className="nd-numeric text-xl">{fan.challengesDone}</p>
          <p className="nd-small text-xs">challenges completed</p>
        </div>
        <div className="text-center">
          <p className="nd-numeric text-xl">{fan.dealsClaimed}</p>
          <p className="nd-small text-xs">deals claimed</p>
        </div>
      </div>

      {/* Edit interests & shows button */}
      <button
        onClick={startEditing}
        className="nd-btn nd-btn-secondary w-full"
      >
        Edit interests &amp; shows
      </button>

      {/* AI settings link */}
      <Link href="/me/ai-settings" className="nd-btn nd-btn-ghost w-full">
        <Sparkles className="w-5 h-5 text-nd-purple" />
        AI Companion Settings
      </Link>

      {/* Sign out */}
      <button
        onClick={async () => {
          const sb = createClient();
          await sb.auth.signOut();
          window.location.href = "/auth/login";
        }}
        className="nd-btn nd-btn-ghost w-full text-nd-danger/70 hover:text-nd-danger flex items-center justify-center gap-2"
      >
        <LogOut className="w-4 h-4" />
        Sign out
      </button>

      {/* Seeded label */}
      {fan.isSeeded && (
        <p className="nd-small text-xs opacity-50">seeded demo fan</p>
      )}

      {/* Footer */}
      <p className="nd-small opacity-50 text-center pt-2">
        Demo — fictional partners and artists
      </p>
    </div>
  );
}
