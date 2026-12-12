"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import Script from "next/script";
import { MapPin, Layers, Loader2, RotateCcw, Navigation, X } from "lucide-react";

interface ZoneMeta {
  pos: [number, number, number];
  size: number;
}
interface HotspotsData {
  zones: Record<string, ZoneMeta>;
  center: [number, number, number];
  heroDir: [number, number, number];
}

const ZONE_INFO: Record<string, [string, string]> = {
  gate: ["Entrance", "The NOVABEACH gate and welcome boulevard."],
  stage: ["Main Stage", "Headline sets and live shows."],
  forno: ["Food Court", "Wood-fired pizza and terrace."],
  dome: ["Dance Dome", "DJ sets and the Copy the Move challenge."],
  carousel: ["Games Zone", "Swing carousel and games."],
  wheel: ["Ferris Wheel", "The view over the whole beach."],
  beach: ["Beach Club", "Bar, lounge and DJ by the sea."],
  plaza: ["Drop Plaza", "The drop sculpture and meeting point."],
};

const metres = (v: number[]) => v.map((n) => n + "m").join(" ");

const USER_ZONE = "gate";

export function MapClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [view, setView] = useState<"3d" | "plan">("3d");
  const [selected, setSelected] = useState<string | null>(null);
  const [modelReady, setModelReady] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [hotspots, setHotspots] = useState<HotspotsData | null>(null);
  const [loadProgress, setLoadProgress] = useState(0);
  const mvRef = useRef<HTMLElement | null>(null);
  const pathSvgRef = useRef<SVGSVGElement | null>(null);
  const rafRef = useRef<number>(0);

  const navZone = searchParams.get("zone");
  const navLabel = searchParams.get("label");
  const [navTarget, setNavTarget] = useState<{ zone: string; label: string } | null>(null);
  const navHandled = useRef(false);

  useEffect(() => {
    fetch("/map/hotspots.json")
      .then((r) => r.json())
      .then((d: HotspotsData) => setHotspots(d))
      .catch(() => {});
  }, []);

  const theta = hotspots
    ? (Math.atan2(hotspots.heroDir[0], hotspots.heroDir[2]) * 180) / Math.PI
    : 0;

  const selectZone = useCallback(
    (id: string | null) => {
      setSelected(id);
      const mv = mvRef.current as HTMLElement & {
        cameraTarget: string;
        cameraOrbit: string;
        model?: { materials: Array<{ name: string; pbrMetallicRoughness: { setBaseColorFactor: (c: number[]) => void } }> };
      };
      if (!mv || !hotspots) return;

      if (id && hotspots.zones[id]) {
        const z = hotspots.zones[id];
        mv.cameraTarget = metres([z.pos[0], z.pos[1] * 0.35, z.pos[2]]);
        mv.cameraOrbit = `${theta}deg 60deg ${Math.max(85, z.size * 3)}m`;
      } else {
        mv.cameraTarget = metres(hotspots.center);
        // tall phone screens: look from higher up and only step back as far as the width needs
        const tall = mv.clientHeight / mv.clientWidth || 1;
        mv.cameraOrbit = `${theta}deg ${tall > 1.2 ? 30 : 48}deg ${Math.round(Math.max(470, 300 * tall))}m`;
      }

      // dim the other zones only when the model keeps one material per zone;
      // a merged single material would darken the whole map, the selection included
      const materials = mv.model?.materials ?? [];
      for (const m of materials) {
        const on = !id || materials.length === 1 || m.name === "Z_" + id || m.name.startsWith("Z_" + id + "_");
        m.pbrMetallicRoughness.setBaseColorFactor(on ? [1, 1, 1, 1] : [0.5, 0.48, 0.58, 1]);
      }
    },
    [hotspots, theta],
  );

  useEffect(() => {
    const mv = mvRef.current;
    if (!mv) return;
    const onLoad = () => setModelReady(true);
    const onProgress = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.totalProgress != null) {
        setLoadProgress(Math.round(detail.totalProgress * 100));
      }
    };
    mv.addEventListener("load", onLoad);
    mv.addEventListener("progress", onProgress);
    return () => {
      mv.removeEventListener("load", onLoad);
      mv.removeEventListener("progress", onProgress);
    };
  }, [scriptLoaded]);

  useEffect(() => {
    if (!modelReady || !hotspots) return;
    if (navZone && hotspots.zones[navZone] && !navHandled.current) {
      navHandled.current = true;
      setNavTarget({ zone: navZone, label: navLabel || ZONE_INFO[navZone]?.[0] || navZone });
      selectZone(navZone);
    } else {
      selectZone(null);
    }
  }, [modelReady, hotspots, selectZone, navZone, navLabel]);

  // Draw SVG path line between user dot and destination hotspot
  useEffect(() => {
    if (!navTarget || !modelReady) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    function updatePath() {
      const mv = mvRef.current;
      const svg = pathSvgRef.current;
      if (!mv || !svg) { rafRef.current = requestAnimationFrame(updatePath); return; }
      const userEl = mv.querySelector('[slot="hotspot-user"]') as HTMLElement | null;
      const destEl = mv.querySelector(`[slot="hotspot-${navTarget!.zone}"]`) as HTMLElement | null;
      if (userEl && destEl) {
        const mvRect = mv.getBoundingClientRect();
        const uRect = userEl.getBoundingClientRect();
        const dRect = destEl.getBoundingClientRect();
        const ux = uRect.left + uRect.width / 2 - mvRect.left;
        const uy = uRect.top + uRect.height / 2 - mvRect.top;
        const dx = dRect.left + dRect.width / 2 - mvRect.left;
        const dy = dRect.top + dRect.height / 2 - mvRect.top;
        svg.setAttribute("viewBox", `0 0 ${mvRect.width} ${mvRect.height}`);
        svg.style.width = mvRect.width + "px";
        svg.style.height = mvRect.height + "px";
        const line = svg.querySelector("line");
        if (line) {
          line.setAttribute("x1", String(ux));
          line.setAttribute("y1", String(uy));
          line.setAttribute("x2", String(dx));
          line.setAttribute("y2", String(dy));
        }
      }
      rafRef.current = requestAnimationFrame(updatePath);
    }
    rafRef.current = requestAnimationFrame(updatePath);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [navTarget, modelReady]);

  return (
    <div className="flex flex-col h-[calc(100dvh-72px)] bg-[#050510]">
      <header className="px-4 pt-4 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-nd-nova" />
          <h1 className="text-lg font-bold text-white">Venue Map</h1>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setView(view === "3d" ? "plan" : "3d");
              setSelected(null);
            }}
            className={`h-9 px-3 flex items-center gap-1.5 rounded-xl border transition-colors text-xs font-medium ${
              view === "3d"
                ? "bg-nd-nova/15 border-nd-nova/30 text-nd-nova"
                : "bg-white/8 border-white/10 text-white/60"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {view === "3d" ? "3D" : "Plan"}
          </button>
          {view === "3d" && (
            <button
              onClick={() => selectZone(null)}
              className="h-9 px-3 flex items-center gap-1.5 rounded-xl bg-white/8 border border-white/10 text-white/60 active:bg-white/15 transition-colors text-xs font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 overflow-hidden relative mx-3 mb-2 rounded-2xl border border-white/8">
        {view === "3d" ? (
          <>
            <Script
              src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js"
              type="module"
              onLoad={() => setScriptLoaded(true)}
            />

            {!modelReady && (
              <div className="absolute inset-0 z-20 flex flex-col items-end justify-end">
                <Image
                  src="/map/venue-3d.webp"
                  alt="Venue preview"
                  fill
                  className="object-cover object-left"
                  priority
                />
                <div className="relative z-10 w-full p-4 bg-gradient-to-t from-black/80 to-transparent">
                  <div className="flex items-center gap-3">
                    <Loader2 className="w-4 h-4 text-nd-nova animate-spin shrink-0" />
                    <div className="flex-1">
                      <div className="nd-progress h-1.5">
                        <div
                          className="nd-progress-fill transition-all duration-300"
                          style={{ width: `${loadProgress}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-xs text-white/60 font-medium tabular-nums w-8 text-right">
                      {loadProgress}%
                    </span>
                  </div>
                  <p className="text-[11px] text-white/40 mt-1.5 text-center">Loading 3D model...</p>
                </div>
              </div>
            )}

            {scriptLoaded && (
              <div className="w-full h-full" style={{ background: "linear-gradient(180deg, #5d70b3 0%, #e9a3ba 42%, #ffd3a3 62%, #7d6480 100%)" }}>
                {/* @ts-expect-error model-viewer is a web component */}
                <model-viewer
                  ref={mvRef}
                  src="/map/venue.glb"
                  alt="3D map of the venue"
                  camera-controls
                  touch-action="none"
                  tone-mapping="neutral"
                  interaction-prompt="none"
                  field-of-view="30deg"
                  min-field-of-view="30deg"
                  max-field-of-view="30deg"
                  interpolation-decay="120"
                  min-camera-orbit="auto 5deg 40m"
                  max-camera-orbit="auto 80deg 1100m"
                  poster="/map/venue-3d.webp"
                  style={{ width: "100%", height: "100%", ["--progress-bar-color" as string]: "transparent", ["--poster-color" as string]: "transparent" }}
                  loading="eager"
                >
                  {hotspots &&
                    Object.entries(hotspots.zones).map(([id, zone]) => {
                      if (!ZONE_INFO[id]) return null;
                      return (
                        <button
                          key={id}
                          className={`pin-3d ${selected === id ? "pin-3d-active" : ""}`}
                          slot={`hotspot-${id}`}
                          data-position={metres(zone.pos)}
                          data-normal="0m 1m 0m"
                          data-visibility-attribute="visible"
                          onClick={() => selectZone(selected === id ? null : id)}
                        >
                          {ZONE_INFO[id][0]}
                        </button>
                      );
                    })}
                  {hotspots?.zones[USER_ZONE] && (
                    <div
                      className="user-dot"
                      slot="hotspot-user"
                      data-position={metres(hotspots.zones[USER_ZONE].pos)}
                      data-normal="0m 1m 0m"
                      data-visibility-attribute="visible"
                    />
                  )}
                {/* @ts-expect-error closing web component */}
                </model-viewer>
                {navTarget && (
                  <svg
                    ref={pathSvgRef}
                    className="absolute inset-0 z-10 pointer-events-none"
                  >
                    <line
                      stroke="#4ADE80"
                      strokeWidth="3"
                      strokeDasharray="8 6"
                      strokeLinecap="round"
                      opacity="0.8"
                    />
                  </svg>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full relative bg-[#0a0a1a]">
            <Image
              src="/map/venue.svg"
              alt="Venue plan"
              fill
              className="object-contain opacity-85"
              priority
            />
          </div>
        )}
      </div>

      {navTarget ? (
        <div className="mx-3 mb-2 p-3 rounded-xl bg-gradient-to-r from-nd-nova/20 to-nd-eclipse border border-nd-nova/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-nd-nova" />
              <div>
                <p className="text-xs text-white/50">Navigate to</p>
                <p className="text-sm font-bold text-white">{navTarget.label}</p>
              </div>
            </div>
            <button
              onClick={() => {
                setNavTarget(null);
                selectZone(null);
                router.replace("/map", { scroll: false });
              }}
              className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
            >
              <X className="w-4 h-4 text-white/60" />
            </button>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center gap-1">
              <div className="w-2.5 h-2.5 rounded-full bg-[#4ADE80] animate-pulse" />
              <span className="text-[11px] text-white/40">You</span>
            </div>
            <div className="flex-1 border-t border-dashed border-white/20 mx-1" />
            <div className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-nd-nova" />
              <span className="text-[11px] text-white/40">{ZONE_INFO[navTarget.zone]?.[0] ?? navTarget.zone}</span>
            </div>
          </div>
        </div>
      ) : selected && ZONE_INFO[selected] ? (
        <div className="mx-3 mb-2 p-3 rounded-xl bg-nd-meteor border border-nd-nova/20">
          <p className="text-sm font-bold text-nd-nova uppercase tracking-wide">
            {ZONE_INFO[selected][0]}
          </p>
          <p className="text-xs text-white/60 mt-1">{ZONE_INFO[selected][1]}</p>
        </div>
      ) : (
        <p className="nd-small opacity-30 text-center py-2">
          Tap a zone to explore
        </p>
      )}

      <style jsx global>{`
        .pin-3d {
          border: 2px solid #FF85C2;
          background: rgba(21, 16, 34, 0.86);
          color: #fff;
          border-radius: 999px;
          padding: 6px 11px;
          font-family: inherit;
          font-weight: 700;
          font-size: 11px;
          line-height: 1;
          text-transform: uppercase;
          white-space: nowrap;
          cursor: pointer;
          transform: translateY(-14px);
          transition: background 0.2s, opacity 0.2s;
        }
        @media (max-width: 500px) {
          .pin-3d {
            padding: 4px 7px;
            font-size: 9px;
          }
        }
        .pin-3d:not([data-visible]) {
          opacity: 0;
          pointer-events: none;
        }
        .pin-3d-active {
          background: #FF5CA8;
          border-color: #fff;
        }
        .user-dot {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #4ADE80;
          border: 3px solid #fff;
          box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.5);
          animation: user-pulse 2s ease-in-out infinite;
          pointer-events: none;
          transform: translateY(-8px);
        }
        .user-dot:not([data-visible]) {
          opacity: 0;
        }
        @keyframes user-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.5); }
          50% { box-shadow: 0 0 0 12px rgba(74, 222, 128, 0); }
        }
      `}</style>
    </div>
  );
}
