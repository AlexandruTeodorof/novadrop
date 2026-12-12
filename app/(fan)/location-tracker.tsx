"use client";

import { useEffect, useRef } from "react";
import { updateFanLocation } from "@/lib/server/actions";

const SEND_INTERVAL_MS = 30_000;

export function LocationTracker() {
  const lastSent = useRef(0);
  const watchId = useRef<number | null>(null);

  useEffect(() => {
    if (!("geolocation" in navigator)) return;

    function onPosition(pos: GeolocationPosition) {
      const now = Date.now();
      if (now - lastSent.current < SEND_INTERVAL_MS) return;
      lastSent.current = now;
      updateFanLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy).catch(() => {});
    }

    watchId.current = navigator.geolocation.watchPosition(onPosition, () => {}, {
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

  return null;
}
