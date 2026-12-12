import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getMyProfile, getPartnerDashboard } from "@/lib/server/actions";
import { DashboardClient } from "./dashboard-client";

async function DashboardLoader() {
  const profileRes = await getMyProfile();
  if (!profileRes.ok || !profileRes.data.isPartner) redirect("/auth/login");

  const dashRes = await getPartnerDashboard();
  if (!dashRes.ok) redirect("/auth/login");

  return (
    <DashboardClient
      partnerName={profileRes.data.name}
      dashboard={dashRes.data}
    />
  );
}

export default function PartnerDashboardPage() {
  return (
    <Suspense fallback={<div className="px-4 pt-6"><p className="nd-small">Loading...</p></div>}>
      <DashboardLoader />
    </Suspense>
  );
}
