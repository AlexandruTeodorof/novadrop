"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Radio, Users, Zap, Star, Clock, Music } from "lucide-react";
import { getVenueData } from "@/lib/server/actions";
import type { VenueData } from "@/lib/server/actions";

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

  const refresh = useCallback(async () => {
    const r = await getVenueData();
    if (r.ok) {
      setData(r.data);
      setClock(r.data.clock);
    }
  }, []);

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
    <div className="nd-nebula min-h-screen p-6 lg:p-10 flex flex-col gap-6">
      {/* ── Top bar: branding + clock + next show ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5 text-nd-danger animate-pulse" />
            <span className="nd-label text-nd-danger">LIVE</span>
          </div>
          <span className="nd-h2 text-white/60">Festival venue</span>
        </div>

        <div className="flex items-center gap-8">
          {data.nextShow && data.nextShowMinutes !== null && (
            <div className="flex items-center gap-3">
              <Music className="w-5 h-5 text-nd-purple" />
              <span className="nd-h2 text-nd-purple">
                {data.nextShow.artistName}
              </span>
              <span className="nd-label text-white/40">in</span>
              <span className="nd-h2 text-nd-ice">
                {formatCountdown(data.nextShowMinutes)}
              </span>
            </div>
          )}
          <div className="nd-numeric text-[48px] text-white tabular-nums">
            {clock}
          </div>
        </div>
      </div>

      {/* ── Main grid ── */}
      <div className="flex-1 grid grid-cols-3 gap-6">
        {/* ── Left: Fan count + active drops ── */}
        <div className="col-span-2 flex flex-col gap-6">
          {/* Fan count */}
          <div className="nd-card p-6 flex items-center gap-6">
            <Users className="w-10 h-10 text-nd-ice" />
            <div>
              <div className="nd-numeric text-[64px] leading-none text-nd-ice">
                {data.fanCount}
              </div>
              <div className="nd-label text-white/40 mt-1">
                FANS AT THE VENUE
              </div>
            </div>
          </div>

          {/* Active drops */}
          <div className="flex-1 flex flex-col gap-4">
            <div className="nd-label text-white/40 flex items-center gap-2">
              <Zap className="w-4 h-4" />
              LIVE DROPS
            </div>

            {data.activeDrops.length === 0 ? (
              <div className="nd-card p-8 flex-1 flex items-center justify-center">
                <p className="nd-h2 text-white/20">No active drops right now</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {data.activeDrops.map((drop) => {
                  const pct =
                    drop.cap > 0
                      ? Math.round((drop.claimedCount / drop.cap) * 100)
                      : 0;
                  return (
                    <div key={drop.id} className="nd-card p-5">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Zap className="w-6 h-6 text-nd-nova" />
                          <span className="nd-h2 text-white">
                            {drop.partnerName}
                          </span>
                          <span className="nd-body text-white/60">
                            {drop.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="nd-numeric text-[32px] text-nd-nova">
                            {drop.claimedCount}
                          </span>
                          <span className="nd-h2 text-white/40">
                            / {drop.cap}
                          </span>
                        </div>
                      </div>

                      <div className="nd-progress h-3">
                        <div
                          className="nd-progress-fill"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        <span className="nd-small">
                          {drop.remaining > 0
                            ? `${drop.remaining} spots left`
                            : "Sold out!"}
                        </span>
                        <span className="nd-small">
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

        {/* ── Right: Achievements + Narrator ── */}
        <div className="flex flex-col gap-6">
          {/* Gold achievements */}
          {data.recentGold.length > 0 && (
            <div className="nd-card p-6">
              <div className="nd-label text-nd-gold flex items-center gap-2 mb-4">
                <Star className="w-4 h-4" />
                NEW GOLD FANS
              </div>
              <div className="flex flex-col gap-3">
                {data.recentGold.map((g, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Star className="w-6 h-6 text-nd-gold" />
                    <div>
                      <div className="nd-h2 text-nd-gold">{g.nickname}</div>
                      {g.perkTitle && (
                        <div className="nd-small">{g.perkTitle}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Narrator ticker */}
          <div className="nd-card p-6 flex-1">
            <div className="nd-label text-nd-purple flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4" />
              FESTIVAL FEED
            </div>
            {data.narratorLines.length > 0 ? (
              <div
                ref={tickerRef}
                className="flex flex-col gap-4 overflow-hidden"
              >
                {data.narratorLines.map((line, i) => (
                  <div
                    key={i}
                    className="nd-body text-white/80 animate-fade-in"
                  >
                    {line.text}
                  </div>
                ))}
              </div>
            ) : (
              <div className="nd-body text-white/20">
                Waiting for festival events…
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="text-center nd-small text-white/20">
            Demo — fictional partners and artists
          </div>
        </div>
      </div>
    </div>
  );
}
