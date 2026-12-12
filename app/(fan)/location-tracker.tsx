"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { updateFanLocation } from "@/lib/server/actions";

type Status = "idle" | "watching" | "denied" | "unavailable";

const SEND_INTERVAL_MS = 30_000;

export function LocationTracker() {
  const [status, setStatus] = useState<Status>("idle");
  const lastSent = useRef(0);
  const watchId = useRef<number | null>(null);

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setStatus("unavailable");
      return;
    }

    function onPosition(pos: GeolocationPosition) {
      setStatus("watching");
      const now = Date.now();
      if (now - lastSent.current < SEND_INTERVAL_MS) return;
      lastSent.current = now;
      updateFanLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy).catch(() => {});
    }

    function onError(err: GeolocationPositionError) {
      if (err.code === err.PERMISSION_DENIED) {
        setStatus("denied");
      }
    }

    watchId.current = navigator.geolocation.watchPosition(onPosition, onError, {
      enableHighAccuracy: false,
      maximumAge: 30_000,
      timeout: 10_000,
    });

    return () => {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, []);

  if (status === "idle" || status === "unavailable" || status === "denied") {
    return null;
  }

  return (
    <div className="fixed top-3 right-3 z-40 flex items-center gap-1.5 bg-nd-eclipse/80 backdrop-blur-sm border border-nd-meteor rounded-full px-2.5 py-1">
      <MapPin className="w-3 h-3 text-nd-success" />
      <span className="nd-small text-[10px] text-nd-success">LIVE</span>
    </div>
  );
}
