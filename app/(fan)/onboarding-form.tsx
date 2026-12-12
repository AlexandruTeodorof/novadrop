"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Music, Utensils, Users, Heart, ChevronDown, ChevronUp } from "lucide-react";
import { saveOnboarding } from "@/lib/server/actions";
import { FOOD_SUBCATEGORIES } from "@/lib/contract";
import type { FestivalDay, InterestTag, FoodSubcategory } from "@/lib/contract";

const SIMPLE_INTERESTS: { tag: InterestTag; label: string; icon: typeof Music }[] = [
  { tag: "music", label: "Music", icon: Music },
  { tag: "family", label: "Family", icon: Users },
  { tag: "friends", label: "Friends", icon: Heart },
];

export function OnboardingForm({ schedule }: { schedule: FestivalDay[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [nickname, setNickname] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [foodOpen, setFoodOpen] = useState(false);
  const [selectedShows, setSelectedShows] = useState<string[]>([]);
  const [activeDay, setActiveDay] = useState(schedule[0]?.date ?? "");

  const hasFoodSubs = interests.some((t) => t.startsWith("food:"));

  function toggleInterest(tag: InterestTag) {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  function toggleFoodSub(sub: FoodSubcategory) {
    setInterests((prev) => {
      const key = `food:${sub}`;
      return prev.includes(key)
        ? prev.filter((t) => t !== key)
        : [...prev, key];
    });
  }

  function toggleShow(id: string) {
    setSelectedShows((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  }

  function handleSubmit() {
    startTransition(async () => {
      const result = await saveOnboarding({
        nickname: nickname.trim() || "Fan",
        interests,
        showIds: selectedShows,
      });
      if (result.ok) {
        window.location.href = "/feed";
      }
    });
  }

  const dayShows = schedule.find((d) => d.date === activeDay)?.shows ?? [];
  const totalPicked = selectedShows.length;

  return (
    <div className="min-h-dvh nd-nebula text-white flex flex-col">
      <header className="px-4 pt-6 pb-4">
        <Image
          src="/brand/novadrop-logo_white-pink.svg"
          alt="Novadrop"
          width={140}
          height={36}
          priority
          className="h-7 w-auto"
        />
      </header>

      <div className="flex-1 px-4 pb-6 space-y-6 overflow-y-auto">
        {/* Interest pills */}
        <div>
          <h1 className="nd-display text-[28px] mb-4">WHAT ARE YOU HERE FOR?</h1>
          <div className="flex flex-wrap gap-2">
            {SIMPLE_INTERESTS.map(({ tag, label, icon: Icon }) => {
              const active = interests.includes(tag);
              return (
                <button
                  key={tag}
                  onClick={() => toggleInterest(tag)}
                  className={`nd-chip gap-2 ${active ? "nd-chip-active" : ""}`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
            <button
              onClick={() => setFoodOpen((prev) => !prev)}
              className={`nd-chip gap-2 ${hasFoodSubs ? "nd-chip-active" : ""}`}
            >
              <Utensils className="w-4 h-4" />
              Food
              {foodOpen
                ? <ChevronUp className="w-3.5 h-3.5" />
                : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Food subcategories */}
          <div
            className={`overflow-hidden transition-all duration-200 ${
              foodOpen ? "max-h-40 mt-3" : "max-h-0"
            }`}
          >
            <p className="nd-label text-white/40 mb-2">WHAT KIND OF FOOD?</p>
            <div className="flex flex-wrap gap-2">
              {FOOD_SUBCATEGORIES.map(({ tag, label }) => {
                const active = interests.includes(`food:${tag}`);
                return (
                  <button
                    key={tag}
                    onClick={() => toggleFoodSub(tag)}
                    className={`nd-chip ${active ? "nd-chip-active" : ""}`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Show picker */}
        {schedule.length > 0 && (
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="nd-h2">Pick your shows</h2>
              {totalPicked > 0 && (
                <span className="text-sm font-medium text-nd-nova">
                  {totalPicked} show{totalPicked !== 1 ? "s" : ""} picked
                </span>
              )}
            </div>

            {/* Day buttons */}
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

            {/* Show list */}
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {dayShows.map((show) => {
                const checked = selectedShows.includes(show.id);
                const time = new Date(show.startsAt).toLocaleTimeString(
                  "en-GB",
                  {
                    hour: "2-digit",
                    minute: "2-digit",
                    timeZone: "Europe/Bucharest",
                  },
                );
                return (
                  <button
                    key={show.id}
                    onClick={() => toggleShow(show.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left min-h-[56px] transition-colors ${
                      checked
                        ? "bg-nd-nova/10 border-2 border-nd-pulsar"
                        : "bg-nd-eclipse border border-nd-meteor"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 ${
                        checked
                          ? "bg-nd-nova border-nd-nova"
                          : "border-white/30"
                      }`}
                    >
                      {checked && (
                        <svg
                          className="w-3.5 h-3.5 text-white"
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
                      <div className="font-semibold truncate">
                        {show.artistName}
                      </div>
                      <div className="text-xs text-white/40">
                        {show.stage}
                      </div>
                    </div>
                    <span className="nd-numeric text-base tabular-nums shrink-0">
                      {time}
                    </span>
                  </button>
                );
              })}
              {dayShows.length === 0 && (
                <p className="nd-small text-center py-4">
                  No more shows tonight. Pick another day.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Nickname */}
        <div>
          <label className="block nd-small mb-2">
            Nickname (optional)
          </label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="What should we call you?"
            maxLength={20}
            className="nd-input"
          />
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={isPending}
          className="nd-btn nd-btn-primary w-full"
        >
          {isPending ? "Setting up…" : "Let's go"}
        </button>
      </div>

      {/* Footer */}
      <footer className="px-4 py-3 text-center">
        <p className="nd-small opacity-50">Demo — fictional partners and artists</p>
      </footer>
    </div>
  );
}
