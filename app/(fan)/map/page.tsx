import { Suspense } from "react";
import { MapClient } from "./map-client";

export default async function MapPage() {
  return (
    <Suspense>
      <MapClient />
    </Suspense>
  );
}
