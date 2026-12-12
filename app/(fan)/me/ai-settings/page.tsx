import { Suspense } from "react";
import { getAiConfig } from "@/lib/server/actions";
import { AiSettingsClient } from "./ai-settings-client";

async function AiSettingsLoader() {
  const result = await getAiConfig();
  const config = result.ok ? result.data : null;
  return <AiSettingsClient initialConfig={config} />;
}

export default function AiSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="px-4 pt-6 pb-4">
          <p className="nd-small">Loading...</p>
        </div>
      }
    >
      <AiSettingsLoader />
    </Suspense>
  );
}
