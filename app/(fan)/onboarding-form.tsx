"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Music, Utensils, Users, Heart } from "lucide-react";
import { saveOnboarding } from "@/lib/server/actions";
import type { FestivalDay, InterestTag } from "@/lib/contract";

const INTEREST_OPTIONS: { tag: InterestTag; label: string; icon: typeof Music }[] = [
  { tag: "music", label: "Music", icon: Music },
  { tag: "food", label: "Food", icon: Utensils },
  { tag: "family", label: "Family", icon: Users },
  { tag: "friends", label: "Friends", icon: Heart },
];

export function OnboardingForm({ schedule }: { schedule: FestivalDay[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [nickname, setNickname] = useState("");
  const [interests, setInterests] = useState<InterestTag[]>([]);
  const [selectedShows, setSelectedShows] = useState<string[]>([]);
  const [activeDay, setActiveDay] = useState(schedule[0]?.date ?? "");

  function toggleInterest(tag: InterestTag) {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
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
        router.push("/feed");
      }
    });
  }

  const dayShows = schedule.find((d) => d.date === activeDay)?.shows ?? [];
  const totalPicked = selectedShows.length;

  return (
    <div className="min-h-dvh nd-nebula text-white flex flex-col">
      {/* Header — F1 wireframe */}
      <header className="px-4 pt-6 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-nd-nova text-lg">◉</span>
          <span className="text-base font-bold tracking-tight">Novadrop</span>
        </div>
        <span className="text-sm font-semibold text-orange-400">Bronze</span>
      </header>

      <div className="flex-1 px-4 pb-6 space-y-6 overflow-y-auto">
        {/* Interest pills */}
        <div>
          <h2 className="nd-h2 mb-3">What are you here for?</h2>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map(({ tag, label, icon: Icon }) => {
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
          </div>
        </div>

        {/* Show picker */}
        {schedule.length > 0 && (
          <div>
            <h2 className="nd-h2 mb-1">Pick your shows</h2>
            {totalPicked > 0 && (
              <p className="nd-small mb-3">
                {totalPicked} show{totalPicked !== 1 ? "s" : ""} picked
              </p>
            )}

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
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-3xl text-left min-h-[44px] transition-colors ${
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
          {isPending ? "Setting up..." : "LET'S GO"}
        </button>
      </div>

      {/* Footer */}
      <footer className="px-4 py-3 text-center">
        <p className="nd-small opacity-50">Demo — fictional partners and artists</p>
      </footer>
    </div>
  );
}
