"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { ZoomIn, ZoomOut, LocateFixed } from "lucide-react";

const ZONES = [
  { id: "Z01", label: "MAIN ENTRANCE", x: 34.5, y: 16.1 },
  { id: "Z02", label: "COMMERCIAL", x: 27.8, y: 20.1 },
  { id: "Z03", label: "CENTRAL PLAZA", x: 34.5, y: 46.4 },
  { id: "Z04", label: "MAIN STAGE", x: 18.8, y: 46.1 },
  { id: "Z05", label: "ENTERTAINMENT", x: 55.3, y: 23.8 },
  { id: "Z06", label: "EXPERIENCE", x: 54.5, y: 15.4 },
  { id: "Z07", label: "DANCE DOME", x: 15.0, y: 23.1 },
  { id: "Z08", label: "FOOD DISTRICT", x: 53.5, y: 45.4 },
  { id: "Z09", label: "DISCOVERY", x: 53.2, y: 57.8 },
  { id: "Z11", label: "GUEST SERVICES", x: 15.0, y: 15.4 },
  { id: "Z13", label: "PROMENADE", x: 34.5, y: 68.4 },
  { id: "Z14", label: "BEACH LOUNGE", x: 21.2, y: 73.1 },
  { id: "Z15", label: "BEACH CLUB", x: 52.4, y: 73.1 },
];

const MIN_SCALE = 1;
const MAX_SCALE = 4;

export function MapClient() {
  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [selected, setSelected] = useState<string | null>(null);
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

  return (
    <div className="flex flex-col h-[calc(100dvh-72px)]">
      <header className="px-4 pt-4 pb-2 flex items-center justify-between">
        <h1 className="nd-h2 text-white">Venue Map</h1>
        <div className="flex items-center gap-1">
          <button
            onClick={() => handleZoom(0.5)}
            className="p-2 rounded-lg bg-nd-meteor text-white/60 active:bg-nd-eclipse"
          >
            <ZoomIn className="w-5 h-5" />
          </button>
          <button
            onClick={() => handleZoom(-0.5)}
            className="p-2 rounded-lg bg-nd-meteor text-white/60 active:bg-nd-eclipse"
          >
            <ZoomOut className="w-5 h-5" />
          </button>
          <button
            onClick={resetView}
            className="p-2 rounded-lg bg-nd-meteor text-white/60 active:bg-nd-eclipse"
          >
            <LocateFixed className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div
        ref={containerRef}
        className="flex-1 overflow-hidden relative touch-none"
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
          {/* SVG Map */}
          <Image
            src="/map/venue.svg"
            alt="Novadrop venue map"
            fill
            className="object-contain"
            priority
          />

          {/* Zone labels */}
          {ZONES.map((zone) => (
            <button
              key={zone.id}
              onClick={() => setSelected(selected === zone.id ? null : zone.id)}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
              style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
            >
              <span
                className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider whitespace-nowrap transition-all ${
                  selected === zone.id
                    ? "bg-nd-nova text-white scale-125 shadow-lg shadow-nd-nova/40"
                    : "bg-black/60 text-white/90 backdrop-blur-sm"
                }`}
              >
                {zone.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <p className="nd-small opacity-50 text-center py-2">
        Demo — fictional partners and artists
      </p>
    </div>
  );
}
