"use client";

import { useState, useEffect, useCallback } from "react";
import { Zap, Target, Calendar, Music, Sparkles, Loader2, Utensils } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { getFeed, getAiCompanionSuggestion, getMatchedPartners } from "@/lib/server/actions";
import type { FanProfile, FeedData, Drop, DropCode, Challenge, MatchedPartner } from "@/lib/contract";
import { DropAlert } from "./drop-alert";
import { ClaimedModal } from "./claimed-modal";
import { TierUpModal } from "./tier-up-modal";
import { QuestCard } from "./quest-card";
import { ChallengeSheet } from "./challenge-sheet";

function formatCountdown(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Bucharest",
  });
}

function timeRemaining(endsAt: string): string {
  const ms = new Date(endsAt).getTime() - Date.now();
  if (ms <= 0) return "Ended";
  const min = Math.ceil(ms / 60000);
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)}h ${min % 60}m`;
}

const TIER_COLORS: Record<string, string> = {
  bronze: "text-orange-400",
  silver: "text-white/80",
  gold: "text-nd-gold",
};

export function FeedClient({
  fan,
  feed: initialFeed,
}: {
  fan: FanProfile;
  feed: FeedData;
}) {
  const [feed, setFeed] = useState(initialFeed);
  const [alertDrop, setAlertDrop] = useState<Drop | null>(null);
  const [claimedCode, setClaimedCode] = useState<DropCode | null>(null);
  const [tierUp, setTierUp] = useState<{ newTier: string; points: number } | null>(null);
  const [newDeals, setNewDeals] = useState(0);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [matchedPartners, setMatchedPartners] = useState<MatchedPartner[]>([]);

  const refreshFeed = useCallback(async () => {
    const result = await getFeed();
    if (result.ok) {
      setFeed((prev) => {
        const prevIds = new Set(prev.activeDrops.map((d) => d.id));
        const added = result.data.activeDrops.filter((d) => !prevIds.has(d.id)).length;
        if (added > 0) setNewDeals((n) => n + added);
        return result.data;
      });
    }
  }, []);

  useEffect(() => {
    const sb = createClient();
    const channel = sb
      .channel("drops-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "drops" },
        async () => {
          setNewDeals((n) => n + 1);
          const result = await getFeed();
          if (result.ok) {
            setFeed(result.data);
            const newest = result.data.activeDrops
              .sort((a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime())[0];
            if (newest && !alertDrop) {
              setAlertDrop(newest);
            }
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "drops" },
        () => refreshFeed(),
      )
      .subscribe();

    return () => {
      sb.removeChannel(channel);
    };
  }, [refreshFeed]);

  useEffect(() => {
    const timer = setInterval(refreshFeed, 10000);
    return () => clearInterval(timer);
  }, [refreshFeed]);

  useEffect(() => {
    getMatchedPartners().then((r) => {
      if (r.ok) setMatchedPartners(r.data);
    });
  }, []);

  function scrollToDeals() {
    setNewDeals(0);
    document.getElementById("live-deals")?.scrollIntoView({ behavior: "smooth" });
  }

  const laterShows = feed.schedule
    .flatMap((d) => d.shows)
    .filter((s) => {
      if (!feed.nextShow) return false;
      return new Date(s.startsAt) > new Date(feed.nextShow.startsAt);
    })
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  const laterShow = laterShows[0] ?? null;

  return (
    <div className="pb-4">
      <header className="px-4 pt-5 pb-3 flex items-center justify-between">
        <Image
          src="/brand/novadrop-logo_white-pink.svg"
          alt="Novadrop"
          width={140}
          height={36}
          priority
          className="h-7 w-auto"
        />
        <span
          className={`nd-badge ${
            fan.tier === "gold"
              ? "bg-nd-gold/15 border border-nd-gold text-nd-gold"
              : fan.tier === "silver"
                ? "bg-white/10 border border-white/30 text-white/80"
                : "bg-orange-400/15 border border-orange-400/40 text-orange-400"
          }`}
        >
          {fan.tier.charAt(0).toUpperCase() + fan.tier.slice(1)} · {fan.points}
        </span>
      </header>

      {/* New deals banner */}
      {newDeals > 0 && (
        <button
          onClick={scrollToDeals}
          className="nd-toast mx-4 mb-3 w-[calc(100%-2rem)] justify-center"
        >
          <Zap className="w-4 h-4 text-nd-nova" />
          <span className="text-sm text-nd-nova font-medium">
            {newDeals} new deal{newDeals !== 1 ? "s" : ""} ↓
          </span>
        </button>
      )}

      <div className="px-4 space-y-5">
        {/* Active Quest */}
        {feed.activeQuest && (
          <QuestCard quest={feed.activeQuest} onQuestUpdate={refreshFeed} />
        )}

        {/* Countdown */}
        {feed.nextShow && feed.freeMinutes !== null && (
          <div>
            <p className="nd-display text-[40px] leading-none tracking-tight">
              {formatCountdown(feed.freeMinutes).toUpperCase()}
            </p>
            <p className="nd-small mt-1">
              until{" "}
              <span className="text-white font-medium">
                {feed.nextShow.artistName}
              </span>
              <span className="text-white/40">
                {" "}· {feed.nextShow.stage}, {formatTime(feed.nextShow.startsAt)}
              </span>
            </p>
          </div>
        )}

        {/* AI Companion */}
        <div>
          {aiSuggestion ? (
            <div className="nd-card border border-nd-nova/30 bg-nd-nova/5 p-4">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-nd-nova shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="nd-label text-xs text-nd-nova mb-1">AI SUGGESTION</p>
                  <p className="text-sm text-white leading-relaxed">{aiSuggestion}</p>
                </div>
              </div>
              <button
                onClick={() => setAiSuggestion(null)}
                className="nd-btn nd-btn-ghost nd-btn-small w-full mt-3 text-xs"
              >
                Dismiss
              </button>
            </div>
          ) : (
            <button
              onClick={async () => {
                setAiLoading(true);
                try {
                  const r = await getAiCompanionSuggestion();
                  setAiSuggestion(r.ok ? r.data : "AI is not available right now.");
                } catch {
                  setAiSuggestion("Could not reach AI. Try again in a moment.");
                }
                setAiLoading(false);
              }}
              disabled={aiLoading}
              className="nd-btn nd-btn-ghost w-full flex items-center justify-center gap-2 border border-nd-nova/20 bg-nd-nova/5"
            >
              {aiLoading ? (
                <Loader2 className="w-4 h-4 text-nd-nova animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 text-nd-nova" />
              )}
              <span className="text-sm text-nd-nova font-medium">
                {aiLoading ? "Thinking..." : "What should I do?"}
              </span>
            </button>
          )}
        </div>

        {/* Matched food partners */}
        {matchedPartners.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Utensils className="w-4 h-4 text-nd-nova" />
              <h2 className="nd-label text-xs">FOR YOU</h2>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x no-scrollbar">
              {matchedPartners.map((p) => (
                <Link
                  key={p.id}
                  href={`/map?zone=${encodeURIComponent(p.zone)}&label=${encodeURIComponent(p.name)}`}
                  className="shrink-0 w-[180px] snap-start nd-card p-3 active:scale-[0.97] transition-transform"
                >
                  <p className="text-sm font-bold text-white mb-1 truncate">{p.name}</p>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {p.foodTags.map((t) => (
                      <span key={t} className="nd-badge text-[10px] bg-nd-nova/10 text-nd-nova border border-nd-nova/20">
                        {t}
                      </span>
                    ))}
                  </div>
                  <p className="nd-small text-xs">{p.zone}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* LIVE DEALS section */}
        <section id="live-deals">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-nd-nova" />
            <h2 className="nd-label">
              LIVE DEALS
            </h2>
            {feed.activeDrops.length > 0 && (
              <span className="nd-small text-nd-nova font-medium">
                · {feed.activeDrops.length}
              </span>
            )}
          </div>

          {feed.activeDrops.length > 0 ? (
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x no-scrollbar">
              {feed.activeDrops
                .sort(
                  (a, b) =>
                    new Date(a.endsAt).getTime() - new Date(b.endsAt).getTime(),
                )
                .map((drop) => {
                  const soldOut = drop.claimedCount >= drop.cap;
                  const ended = new Date(drop.endsAt) <= new Date();
                  const disabled = soldOut || ended;
                  return (
                    <div
                      key={drop.id}
                      className={`shrink-0 w-[240px] snap-start nd-card border border-nd-pulsar p-4 ${
                        disabled ? "opacity-60" : ""
                      }`}
                    >
                      <p className="nd-label text-xs text-nd-nova mb-1">
                        {drop.partnerName.toUpperCase()}
                      </p>
                      <h3 className="text-lg font-bold mb-2 line-clamp-2">
                        {drop.title}
                      </h3>
                      <div className="flex items-center justify-between nd-small text-xs mb-3">
                        <span>
                          {ended ? "Ended" : timeRemaining(drop.endsAt)}
                        </span>
                        <span>
                          {soldOut
                            ? "Sold out"
                            : `${drop.cap - drop.claimedCount} left`}
                        </span>
                      </div>
                      {!disabled && (
                        <button
                          onClick={() => setAlertDrop(drop)}
                          className="nd-btn nd-btn-primary nd-btn-small w-full"
                        >
                          Claim deal
                        </button>
                      )}
                    </div>
                  );
                })}
            </div>
          ) : (
            <p className="nd-small py-4">
              No deals right now. New ones appear here.
            </p>
          )}
        </section>

        {/* CHALLENGES section */}
        {feed.challenges.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-4 h-4 text-nd-gold" />
              <h2 className="nd-label">
                CHALLENGES FOR YOU
              </h2>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x no-scrollbar">
              {feed.challenges.slice(0, 5).map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => setActiveChallenge(ch)}
                  className="shrink-0 w-[220px] snap-start nd-card p-4 text-left active:scale-[0.97] transition-transform"
                >
                  <h3 className="text-sm font-semibold mb-1 line-clamp-2">
                    {ch.title}
                  </h3>
                  <p className="nd-small text-xs mb-2">
                    {ch.partnerName}
                  </p>
                  <div className="flex items-center gap-3 nd-small text-xs">
                    <span>{ch.durationMin} min</span>
                    <span className="text-nd-gold font-semibold">
                      +{ch.points} pts
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* LATER section */}
        {laterShow && (
          <p className="nd-small">
            <span className="font-bold text-white/60">LATER</span>{" "}
            {laterShow.artistName} · {laterShow.stage},{" "}
            {formatTime(laterShow.startsAt)}
          </p>
        )}

        {/* SCHEDULE */}
        {feed.schedule.length > 0 && (() => {
          const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Bucharest" });
          const days = feed.schedule.map((d) => d.date).sort();
          const activeDay = selectedDay && days.includes(selectedDay) ? selectedDay : (days.includes(today) ? today : days[0]);
          const dayShows = feed.schedule.find((d) => d.date === activeDay)?.shows ?? [];
          const picked = new Set(fan.pickedShowIds);
          const sorted = [...dayShows].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
          const pickedShows = sorted.filter((s) => picked.has(s.id));
          const otherShows = sorted.filter((s) => !picked.has(s.id));

          return (
            <section>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-nd-ice" />
                  <h2 className="nd-label">SCHEDULE</h2>
                </div>
                {days.length > 1 && (
                  <div className="flex gap-1.5">
                    {days.map((d) => {
                      const label = new Date(d + "T00:00:00+02:00").toLocaleDateString("en-GB", {
                        day: "numeric", month: "short", timeZone: "Europe/Bucharest",
                      });
                      return (
                        <button
                          key={d}
                          onClick={() => setSelectedDay(d)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                            d === activeDay
                              ? "bg-nd-nova/15 text-nd-nova border border-nd-nova/30"
                              : "bg-white/5 text-white/40 border border-white/10"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                {pickedShows.length > 0 && (
                  <p className="text-[11px] text-nd-nova/60 uppercase tracking-wider font-semibold">My picks</p>
                )}
                {pickedShows.map((show) => {
                  const isPast = new Date(show.startsAt).getTime() + 90 * 60_000 < Date.now();
                  const isNext = feed.nextShow?.id === show.id;
                  return (
                    <div
                      key={show.id}
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        isNext
                          ? "bg-nd-nova/10 border border-nd-nova/30"
                          : isPast
                            ? "opacity-40"
                            : "bg-nd-meteor/50"
                      }`}
                    >
                      <Music className={`w-4 h-4 shrink-0 ${isNext ? "text-nd-nova" : "text-white/40"}`} />
                      <div className="flex-1 min-w-0">
                        <span className={`text-sm font-semibold ${isNext ? "text-nd-nova" : "text-white"}`}>
                          {show.artistName}
                        </span>
                        <span className="nd-small text-white/40 ml-2">{show.stage}</span>
                      </div>
                      <span className={`nd-numeric text-sm shrink-0 ${isNext ? "text-nd-nova" : "text-white/50"}`}>
                        {formatTime(show.startsAt)}
                      </span>
                    </div>
                  );
                })}
                {otherShows.length > 0 && pickedShows.length > 0 && (
                  <p className="text-[11px] text-white/25 uppercase tracking-wider font-semibold mt-3">Other shows</p>
                )}
                {otherShows.map((show) => {
                  const isPast = new Date(show.startsAt).getTime() + 90 * 60_000 < Date.now();
                  return (
                    <div
                      key={show.id}
                      className={`flex items-center gap-3 p-2.5 rounded-lg bg-white/[0.02] ${isPast ? "opacity-20" : "opacity-40"}`}
                    >
                      <Music className="w-3.5 h-3.5 shrink-0 text-white/20" />
                      <div className="flex-1 min-w-0">
                        <span className="text-xs text-white/40">{show.artistName}</span>
                        <span className="nd-small text-white/20 ml-2 text-[10px]">{show.stage}</span>
                      </div>
                      <span className="nd-numeric text-xs shrink-0 text-white/25">
                        {formatTime(show.startsAt)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })()}

        {/* Enter code / My codes row */}
        <div className="flex gap-3">
          <Link
            href="/code"
            className="nd-btn nd-btn-ghost nd-btn-small flex-1 text-sm"
          >
            Enter code
          </Link>
          <Link
            href="/code"
            className="nd-btn nd-btn-ghost nd-btn-small flex-1 text-sm"
          >
            My codes
          </Link>
        </div>

        {/* Footer */}
        <p className="nd-small opacity-50 text-center pt-2">
          Demo — fictional partners and artists
        </p>
      </div>

      {/* Drop Alert overlay */}
      {alertDrop && (
        <DropAlert
          drop={alertDrop}
          onClose={() => setAlertDrop(null)}
          onClaimed={(code) => {
            setAlertDrop(null);
            setClaimedCode(code);
            refreshFeed();
          }}
        />
      )}

      {/* Claimed code modal */}
      {claimedCode && (
        <ClaimedModal
          code={claimedCode}
          onClose={() => {
            setClaimedCode(null);
            refreshFeed();
          }}
        />
      )}

      {/* Tier up modal */}
      {tierUp && (
        <TierUpModal
          newTier={tierUp.newTier}
          points={tierUp.points}
          onClose={() => setTierUp(null)}
        />
      )}

      {/* Challenge sheet */}
      {activeChallenge && (
        <ChallengeSheet
          challenge={activeChallenge}
          onClose={() => {
            setActiveChallenge(null);
            refreshFeed();
          }}
          onComplete={(points, tierChanged, newTier) => {
            if (tierChanged) setTierUp({ newTier, points });
            refreshFeed();
          }}
        />
      )}
    </div>
  );
}
