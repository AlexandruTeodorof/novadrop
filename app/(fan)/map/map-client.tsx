"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { ZoomIn, ZoomOut, LocateFixed, MapPin, Layers } from "lucide-react";

const ZONES = [
  { id: "Z01", label: "Main Entrance", x: 38.5, y: 8.5 },
  { id: "Z02", label: "Commercial", x: 30.5, y: 22.0 },
  { id: "Z03", label: "Central Plaza", x: 40.0, y: 42.0 },
  { id: "Z04", label: "Main Stage", x: 22.0, y: 48.0, hot: true },
  { id: "Z05", label: "Entertainment", x: 62.0, y: 22.0 },
  { id: "Z06", label: "Experience", x: 55.0, y: 11.0 },
  { id: "Z07", label: "Dance Dome", x: 14.0, y: 20.0, hot: true },
  { id: "Z08", label: "Food District", x: 56.0, y: 38.0 },
  { id: "Z09", label: "Discovery", x: 60.0, y: 56.0 },
  { id: "Z10", label: "Sanitary Hub", x: 5.0, y: 34.0 },
  { id: "Z11", label: "Guest Services", x: 26.0, y: 13.0 },
  { id: "Z12", label: "Technical", x: 5.5, y: 52.0 },
  { id: "Z13", label: "Promenade", x: 38.0, y: 68.0 },
  { id: "Z14", label: "Beach Lounge", x: 24.0, y: 80.0 },
  { id: "Z15", label: "Beach Club", x: 56.0, y: 78.0, hot: true },
];

const MIN_SCALE = 1;
const MAX_SCALE = 4;

export function MapClient() {
  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [selected, setSelected] = useState<string | null>(null);
  const [view, setView] = useState<"3d" | "plan">("3d");
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startX: number; startY: number; startTx: number; startTy: number } | null>(null);
  const lastTouchDist = useRef<number | null>(null);

  const clampTranslate = useCallback(
    (tx: number, ty: number, s: number) => {
      const el = containerRef.current;
      if (!el) return { x: tx, y: ty };
      const maxTx = (el.clientWidth * (s - 1)) / 2;
      const maxTy = (el.clientHeight * (s - 1)) / 2;
      return {
        x: Math.max(-maxTx, Math.min(maxTx, tx)),
        y: Math.max(-maxTy, Math.min(maxTy, ty)),
      };
    },
    [],
  );

  const handleZoom = useCallback(
    (delta: number) => {
      setScale((prev) => {
        const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, prev + delta));
        if (next === 1) setTranslate({ x: 0, y: 0 });
        return next;
      });
    },
    [],
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (scale <= 1) return;
      dragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        startTx: translate.x,
        startTy: translate.y,
      };
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    },
    [scale, translate],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setTranslate(
        clampTranslate(dragRef.current.startTx + dx, dragRef.current.startTy + dy, scale),
      );
    },
    [scale, clampTranslate],
  );

  const handlePointerUp = useCallback(() => {
    dragRef.current = null;
  }, []);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (lastTouchDist.current !== null) {
          const delta = (dist - lastTouchDist.current) * 0.01;
          handleZoom(delta);
        }
        lastTouchDist.current = dist;
      }
    },
    [handleZoom],
  );

  const handleTouchEnd = useCallback(() => {
    lastTouchDist.current = null;
  }, []);

  const resetView = useCallback(() => {
    setScale(1);
    setTranslate({ x: 0, y: 0 });
    setSelected(null);
  }, []);

  const selectedZone = ZONES.find((z) => z.id === selected);

  return (
    <div className="flex flex-col h-[calc(100dvh-72px)] bg-[#050510]">
      {/* Header */}
      <header className="px-4 pt-4 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-nd-nova" />
          <h1 className="text-lg font-bold text-white">Venue Map</h1>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => { setView(view === "3d" ? "plan" : "3d"); resetView(); }}
            className={`h-9 px-3 flex items-center gap-1.5 rounded-xl border transition-colors text-xs font-medium ${
              view === "3d"
                ? "bg-nd-nova/15 border-nd-nova/30 text-nd-nova"
                : "bg-white/8 border-white/10 text-white/60"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {view === "3d" ? "3D" : "Plan"}
          </button>
          <button
            onClick={() => handleZoom(0.5)}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/8 border border-white/10 text-white/60 active:bg-white/15 transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleZoom(-0.5)}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/8 border border-white/10 text-white/60 active:bg-white/15 transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={resetView}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/8 border border-white/10 text-white/60 active:bg-white/15 transition-colors"
          >
            <LocateFixed className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Map container */}
      <div
        ref={containerRef}
        className="flex-1 overflow-hidden relative touch-none mx-3 mb-2 rounded-2xl border border-white/8 bg-[#0a0a1a]"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="w-full h-full relative"
          style={{
            transform: `scale(${scale}) translate(${translate.x / scale}px, ${translate.y / scale}px)`,
            transformOrigin: "center center",
            transition: dragRef.current ? "none" : "transform 0.2s ease-out",
          }}
        >
          {/* Map image */}
          {view === "3d" ? (
            <Image
              src="/map/venue-3d.webp"
              alt="Novadrop venue 3D render"
              fill
              className="object-cover object-left"
              priority
              sizes="100vw"
            />
          ) : (
            <Image
              src="/map/venue.svg"
              alt="Novadrop venue plan"
              fill
              className="object-contain opacity-85"
              priority
            />
          )}

          {/* Zone markers — only on plan view or when zoomed on 3D */}
          {(view === "plan" || scale >= 1) && ZONES.map((zone) => {
            const isSelected = selected === zone.id;
            return (
              <button
                key={zone.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelected(isSelected ? null : zone.id);
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10 group"
                style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
              >
                <div className="flex flex-col items-center gap-0.5">
                  <div
                    className={`w-2.5 h-2.5 rounded-full border-2 transition-all ${
                      isSelected
                        ? "bg-nd-nova border-nd-nova scale-150 shadow-[0_0_12px_rgba(255,92,168,0.6)]"
                        : zone.hot
                          ? "bg-nd-nova/80 border-nd-nova/60"
                          : "bg-white/90 border-white/60"
                    }`}
                  />
                  <span
                    className={`text-[8px] font-semibold tracking-wide whitespace-nowrap px-1.5 py-0.5 rounded transition-all leading-none ${
                      isSelected
                        ? "bg-nd-nova text-white shadow-lg shadow-nd-nova/30 scale-110"
                        : "bg-black/70 text-white/90 backdrop-blur-sm group-hover:bg-black/90"
                    }`}
                  >
                    {zone.label.toUpperCase()}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Zoom level indicator */}
        {scale > 1 && (
          <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm rounded-lg px-2 py-1 text-[10px] text-white/50 font-medium">
            {scale.toFixed(1)}x
          </div>
        )}
      </div>

      {/* Selected zone detail card */}
      {selectedZone ? (
        <div className="mx-3 mb-2 p-3 rounded-xl bg-nd-meteor border border-white/8 flex items-center gap-3">
          <div
            className={`w-3 h-3 rounded-full shrink-0 ${
              selectedZone.hot ? "bg-nd-nova shadow-[0_0_8px_rgba(255,92,168,0.5)]" : "bg-white/40"
            }`}
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white">{selectedZone.label}</p>
            <p className="text-[11px] text-white/40">{selectedZone.id}{selectedZone.hot ? " · Popular zone" : ""}</p>
          </div>
          <button
            onClick={() => setSelected(null)}
            className="text-[11px] text-white/40 px-2 py-1 rounded-lg hover:bg-white/5"
          >
            Close
          </button>
        </div>
      ) : (
        <p className="nd-small opacity-30 text-center py-2">
          Tap a zone to see details
        </p>
      )}
    </div>
  );
}
