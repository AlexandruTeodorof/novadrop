import { Suspense } from "react";
import { getMyCodes } from "@/lib/server/actions";
import { CodesClient } from "./codes-client";

async function CodesLoader() {
  const result = await getMyCodes();
  const codes = result.ok ? result.data : { dropCodes: [], challengeCodes: [] };
  return <CodesClient initialCodes={codes} />;
}

export default function CodesPage() {
  return (
    <Suspense fallback={<div className="px-4 pt-6"><p className="nd-small">Loading...</p></div>}>
      <CodesLoader />
    </Suspense>
  );
}
