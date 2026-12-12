"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Radio, Users, Zap, Star, Clock, Music, Activity, Send, Play, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { getVenueData, runDensityCheck, getCrowdInsight } from "@/lib/server/actions";
import type { VenueData } from "@/lib/server/actions";
import type { DensityMap } from "@/lib/contract";

function densityColor(ratio: number): [number, number, number, number] {
  if (ratio <= 0.5) {
    return [ratio * 2, 1, 0.2, 1];
  }
  return [1, 1 - (ratio - 0.5) * 2, 0.2, 1];
}

type DemoStep = "idle" | "seeding" | "analyzing" | "detected" | "dispatching" | "done";

function formatCountdown(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m.toString().padStart(2, "0")}m` : `${h}h`;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Bucharest",
  });
}

export function VenueClient() {
  const [data, setData] = useState<VenueData | null>(null);
  const [clock, setClock] = useState("");
  const tickerRef = useRef<HTMLDivElement>(null);
  const [density, setDensity] = useState<DensityMap | null>(null);
  const [questsDispatched, setQuestsDispatched] = useState<number | null>(null);
  const [densityLoading, setDensityLoading] = useState(false);
  const [densityError, setDensityError] = useState<string | null>(null);
  const [crowdInsight, setCrowdInsight] = useState<string | null>(null);
  const [demoStep, setDemoStep] = useState<DemoStep>("idle");
  const [demoFansPlaced, setDemoFansPlaced] = useState(0);
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    setIsDemoMode(new URLSearchParams(window.location.search).has("demo"));
  }, []);

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const refresh = useCallback(async () => {
    const r = await getVenueData();
    if (r.ok) {
      setData(r.data);
      setClock(r.data.clock);
    }
  }, []);

  const handleDensityCheck = useCallback(async () => {
    setDensityLoading(true);
    setDensityError(null);
    setCrowdInsight(null);
    setQuestsDispatched(null);
    try {
      const r = await runDensityCheck();
      if (r.ok) {
        setDensity(r.data.densityMap);
        setQuestsDispatched(r.data.questsDispatched);
        getCrowdInsight(r.data.densityMap.zones).then((ir) => {
          if (ir.ok && ir.data) setCrowdInsight(ir.data);
        }).catch(() => {});
      } else {
        setDensityError(r.error === "no_data" ? "No fan location data yet" : "Sign in as a partner to run density checks");
      }
    } catch {
      setDensityError("Something went wrong");
    } finally {
      setDensityLoading(false);
    }
  }, []);

  const handleDemoSequence = useCallback(async () => {
    setDemoStep("seeding");
    setDensity(null);
    setQuestsDispatched(null);
    setDensityError(null);
    setCrowdInsight(null);

    try {
      const demoKey = new URLSearchParams(window.location.search).get("demo") ?? "";
      const seedRes = await fetch("/demo/density", {
        method: "POST",
        headers: { "x-demo-key": demoKey },
      });
      const seedData = await seedRes.json();
      if (!seedRes.ok) {
        setDensityError(seedData.hint ?? "Demo seed failed");
        setDemoStep("idle");
        return;
      }
      setDemoFansPlaced(seedData.fansPlaced);

      await sleep(1500);
      setDemoStep("analyzing");

      await sleep(800);
      const r = await runDensityCheck();
      if (!r.ok) {
        setDensityError("Density check failed — sign in as a partner first");
        setDemoStep("idle");
        return;
      }

      setDensity(r.data.densityMap);
      getCrowdInsight(r.data.densityMap.zones).then((ir) => {
        if (ir.ok && ir.data) setCrowdInsight(ir.data);
      }).catch(() => {});
      setDemoStep("detected");
      await sleep(2000);

      setDemoStep("dispatching");
      setQuestsDispatched(r.data.questsDispatched);
      await sleep(1500);

      setDemoStep("done");
      await refresh();
    } catch {
      setDensityError("Demo sequence failed");
      setDemoStep("idle");
    }
  }, [refresh]);

  // Poll every 5s
  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, [refresh]);

  // Live clock (updates every second)
  useEffect(() => {
    const id = setInterval(() => {
      setClock(
        new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          timeZone: "Europe/Bucharest",
        }),
      );
    }, 1000);
    return () => clearInterval(id);
  }, []);

  if (!data) {
    return (
      <div className="nd-nebula min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="nd-display text-nd-nova mb-4">NOVADROP</div>
          <p className="nd-h2 text-white/40 animate-pulse">
            Connecting to venue…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="nd-nebula min-h-screen p-4 lg:p-10 flex flex-col gap-4 lg:gap-6 overflow-x-hidden">
      {/* ── Top bar: back + branding + clock + next show ── */}
      <div className="flex flex-wrap items-center justify-between gap-2 lg:gap-3">
        <div className="flex items-center gap-2 lg:gap-4 shrink-0">
          <Link href="/p" className="flex items-center gap-1.5 text-white/50 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4 lg:w-5 lg:h-5" />
            <span className="nd-small text-xs hidden sm:inline">Dashboard</span>
          </Link>
          <div className="w-px h-4 bg-white/20 hidden sm:block" />
          <div className="flex items-center gap-1.5">
            <Radio className="w-4 h-4 lg:w-5 lg:h-5 text-nd-danger animate-pulse" />
            <span className="nd-label text-nd-danger text-xs lg:text-sm">LIVE</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 lg:gap-8">
          {data.nextShow && data.nextShowMinutes !== null && (
            <div className="flex items-center gap-1.5 lg:gap-3">
              <Music className="w-4 h-4 lg:w-5 lg:h-5 text-nd-purple shrink-0" />
              <span className="nd-h2 text-nd-purple text-xs lg:text-base truncate max-w-[80px] lg:max-w-none">
                {data.nextShow.artistName}
              </span>
              <span className="nd-label text-white/40 text-xs">in</span>
              <span className="nd-h2 text-nd-ice text-xs lg:text-base whitespace-nowrap">
                {formatCountdown(data.nextShowMinutes)}
              </span>
            </div>
          )}
          <div className="nd-numeric text-xl lg:text-[48px] text-white tabular-nums whitespace-nowrap">
            {clock}
          </div>
        </div>
      </div>

      {/* ── Main grid ── */}
      <div className="flex-1 flex flex-col lg:grid lg:grid-cols-3 gap-4 lg:gap-6">
        {/* ── Left: Fan count + active drops ── */}
        <div className="lg:col-span-2 flex flex-col gap-4 lg:gap-6">
          {/* Fan count */}
          <div className="nd-card p-4 lg:p-6 flex items-center gap-4 lg:gap-6">
            <Users className="w-8 h-8 lg:w-10 lg:h-10 text-nd-ice" />
            <div>
              <div className="nd-numeric text-4xl lg:text-[64px] leading-none text-nd-ice">
                {data.fanCount}
              </div>
              <div className="nd-label text-white/40 mt-1 text-xs lg:text-sm">
                FANS AT THE VENUE
              </div>
            </div>
          </div>

          {/* Crowd Intelligence */}
          <div className="nd-card p-4 lg:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div className="nd-label text-nd-purple flex items-center gap-2 text-xs lg:text-sm">
                <Activity className="w-4 h-4" />
                CROWD INTELLIGENCE
              </div>
              <div className="flex items-center gap-2">
                {isDemoMode && (
                  <button
                    onClick={handleDemoSequence}
                    disabled={demoStep !== "idle" && demoStep !== "done"}
                    className="px-3 py-1.5 lg:px-4 lg:py-2 text-xs lg:text-sm flex items-center gap-1.5 rounded-lg font-bold disabled:opacity-50 bg-nd-danger text-white animate-pulse hover:animate-none"
                  >
                    <Play className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                    DEMO
                  </button>
                )}
                <button
                  onClick={handleDensityCheck}
                  disabled={densityLoading}
                  className="nd-btn px-3 py-1.5 lg:px-4 lg:py-2 text-xs lg:text-sm flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                  {densityLoading ? "Analyzing…" : "Run Density Check"}
                </button>
              </div>
            </div>

            {demoStep !== "idle" && demoStep !== "done" && (
              <div className="mb-4 p-4 rounded-lg border-2 border-nd-nova/50 bg-nd-nova/5 text-center">
                {demoStep === "seeding" && (
                  <div className="animate-pulse">
                    <div className="nd-h2 text-nd-nova">Simulating crowd buildup...</div>
                    <div className="nd-small text-white/50 mt-1">{demoFansPlaced ? `${demoFansPlaced} fans clustering in Food Court` : "Placing fans in Food Court…"}</div>
                  </div>
                )}
                {demoStep === "analyzing" && (
                  <div className="animate-pulse">
                    <div className="nd-h2 text-nd-ice">AI analyzing crowd density...</div>
                    <div className="nd-small text-white/50 mt-1">Scanning GPS data across all zones</div>
                  </div>
                )}
                {demoStep === "detected" && (
                  <div className="animate-bounce">
                    <div className="nd-h2 text-nd-danger text-xl">HOTSPOT DETECTED</div>
                    <div className="nd-small text-nd-danger/70 mt-1">Food Court is overcrowded — dispatching quests</div>
                  </div>
                )}
                {demoStep === "dispatching" && (
                  <div className="animate-pulse">
                    <div className="nd-h2 text-nd-success">Dispatching dispersal quests...</div>
                    <div className="nd-small text-white/50 mt-1">Sending fans to quieter zones with AI-generated challenges</div>
                  </div>
                )}
              </div>
            )}

            {densityError && (
              <p className="nd-small text-nd-danger mb-3">{densityError}</p>
            )}

            {density && (
              <div className="space-y-3">
                {/* Heatmap legend */}
                <div className="flex items-center gap-3 mb-1">
                  <span className="nd-small text-white/40">Density:</span>
                  <div className="flex items-center gap-1">
                    <span className="nd-small text-white/40">Low</span>
                    <div className="w-24 h-2 rounded-full" style={{
                      background: (() => {
                        const stops = [0, 0.25, 0.5, 0.75, 1].map((r) => {
                          const [cr, cg, cb] = densityColor(r);
                          return `rgb(${Math.round(cr * 255)},${Math.round(cg * 255)},${Math.round(cb * 255)})`;
                        });
                        return `linear-gradient(to right, ${stops.join(", ")})`;
                      })(),
                    }} />
                    <span className="nd-small text-white/40">High</span>
                  </div>
                </div>

                <div className="grid gap-2">
                  {(() => {
                    const maxFans = Math.max(...density.zones.map((d) => d.fanCount), 1);
                    return density.zones.map((z) => {
                    const ratio = z.fanCount / maxFans;
                    const pct = Math.round(ratio * 100);
                    const [r, g, b] = densityColor(ratio);
                    const barColor = `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
                    return (
                      <div key={z.zone} className="flex items-center gap-2 lg:gap-3">
                        <div className="w-20 lg:w-28 shrink-0 flex items-center gap-1.5">
                          {z.isHotspot && (
                            <span className="w-2 h-2 rounded-full bg-nd-danger animate-pulse shrink-0" />
                          )}
                          <span className={`nd-small truncate text-xs lg:text-sm ${z.isHotspot ? "text-nd-danger font-bold" : "text-white/70"}`}>
                            {z.zone}
                          </span>
                        </div>
                        <div className="flex-1 h-4 lg:h-5 bg-nd-meteor rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{ width: `${pct}%`, backgroundColor: barColor }}
                          />
                        </div>
                        <span className="nd-numeric text-sm w-8 text-right">
                          {z.fanCount}
                        </span>
                      </div>
                    );
                    });
                  })()}
                </div>

                {/* AI crowd insight */}
                {crowdInsight && (
                  <div className="p-3 rounded-lg bg-nd-purple/10 border border-nd-purple/20">
                    <p className="nd-small text-nd-purple">{crowdInsight}</p>
                  </div>
                )}

                {questsDispatched !== null && (
                  <div className={`mt-3 p-3 rounded-lg text-center ${questsDispatched > 0 ? "bg-nd-success/10 border border-nd-success/30" : "bg-nd-meteor"}`}>
                    {questsDispatched > 0 ? (
                      <span className="nd-h2 text-nd-success">
                        {questsDispatched} dispersal quest{questsDispatched !== 1 ? "s" : ""} dispatched
                      </span>
                    ) : (
                      <span className="nd-body text-white/50">No hotspots — all zones balanced</span>
                    )}
                  </div>
                )}
              </div>
            )}

            {!density && !densityError && (
              <p className="nd-body text-white/30">Press the button to analyze crowd distribution</p>
            )}
          </div>

          {/* Active drops */}
          <div className="flex-1 flex flex-col gap-3 lg:gap-4">
            <div className="nd-label text-white/40 flex items-center gap-2 text-xs lg:text-sm">
              <Zap className="w-4 h-4" />
              LIVE DROPS
            </div>

            {data.activeDrops.length === 0 ? (
              <div className="nd-card p-6 lg:p-8 flex-1 flex items-center justify-center">
                <p className="nd-h2 text-white/20 text-sm lg:text-base">No active drops right now</p>
              </div>
            ) : (
              <div className="grid gap-3 lg:gap-4">
                {data.activeDrops.map((drop) => {
                  const pct =
                    drop.cap > 0
                      ? Math.round((drop.claimedCount / drop.cap) * 100)
                      : 0;
                  return (
                    <div key={drop.id} className="nd-card p-3 lg:p-5">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-3 mb-2 lg:mb-3">
                        <div className="flex items-center gap-2 lg:gap-3 min-w-0">
                          <Zap className="w-5 h-5 lg:w-6 lg:h-6 text-nd-nova shrink-0" />
                          <span className="nd-h2 text-white text-sm lg:text-base truncate">
                            {drop.partnerName}
                          </span>
                          <span className="nd-body text-white/60 text-xs lg:text-sm truncate hidden sm:block">
                            {drop.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 pl-7 sm:pl-0">
                          <span className="nd-numeric text-xl lg:text-[32px] text-nd-nova">
                            {drop.claimedCount}
                          </span>
                          <span className="nd-h2 text-white/40 text-sm lg:text-base">
                            / {drop.cap}
                          </span>
                        </div>
                      </div>

                      <div className="nd-progress h-2 lg:h-3">
                        <div
                          className="nd-progress-fill"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between mt-1.5 lg:mt-2">
                        <span className="nd-small text-xs">
                          {drop.remaining > 0
                            ? `${drop.remaining} spots left`
                            : "Sold out!"}
                        </span>
                        <span className="nd-small text-xs">
                          ends {formatTime(drop.endsAt)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── Right / Bottom: Achievements + Narrator ── */}
        <div className="flex flex-col gap-4 lg:gap-6">
          {/* Gold achievements */}
          {data.recentGold.length > 0 && (
            <div className="nd-card p-4 lg:p-6">
              <div className="nd-label text-nd-gold flex items-center gap-2 mb-3 lg:mb-4 text-xs lg:text-sm">
                <Star className="w-4 h-4" />
                NEW GOLD FANS
              </div>
              <div className="flex flex-col gap-2 lg:gap-3">
                {data.recentGold.map((g, i) => (
                  <div key={i} className="flex items-center gap-2 lg:gap-3">
                    <Star className="w-5 h-5 lg:w-6 lg:h-6 text-nd-gold" />
                    <div>
                      <div className="nd-h2 text-nd-gold text-sm lg:text-base">{g.nickname}</div>
                      {g.perkTitle && (
                        <div className="nd-small text-xs">{g.perkTitle}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Narrator ticker */}
          <div className="nd-card p-4 lg:p-6 flex-1">
            <div className="nd-label text-nd-purple flex items-center gap-2 mb-3 lg:mb-4 text-xs lg:text-sm">
              <Clock className="w-4 h-4" />
              FESTIVAL FEED
            </div>
            {data.narratorLines.length > 0 ? (
              <div
                ref={tickerRef}
                className="flex flex-col gap-3 lg:gap-4 overflow-hidden"
              >
                {data.narratorLines.map((line, i) => (
                  <div
                    key={i}
                    className="nd-body text-white/80 animate-fade-in text-sm lg:text-base"
                  >
                    {line.text}
                  </div>
                ))}
              </div>
            ) : (
              <div className="nd-body text-white/20 text-sm">
                Waiting for festival events…
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="text-center nd-small text-white/20 text-xs pb-4 lg:pb-0">
            Demo — fictional partners and artists
          </div>
        </div>
      </div>
    </div>
  );
}
