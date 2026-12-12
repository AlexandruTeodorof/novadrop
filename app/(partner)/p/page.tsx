import { redirect } from "next/navigation";
import { getMyProfile, getPartnerDashboard } from "@/lib/server/actions";
import { DashboardClient } from "./dashboard-client";

export default async function PartnerDashboardPage() {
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
