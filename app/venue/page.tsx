import { Suspense } from "react";
import { VenueClient } from "./venue-client";

export default function VenuePage() {
  return (
    <Suspense
      fallback={
        <div className="nd-nebula min-h-screen flex items-center justify-center">
          <p className="nd-h1 text-white/40 animate-pulse">Loading venue…</p>
        </div>
      }
    >
      <VenueClient />
    </Suspense>
  );
}
