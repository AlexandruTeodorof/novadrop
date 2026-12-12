import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getMyProfile } from "@/lib/server/actions";
import { TabBar } from "./tab-bar";
import { LocationTracker } from "./location-tracker";

async function FanShell({ children }: { children: React.ReactNode }) {
  const result = await getMyProfile();

  if (result.ok && result.data.isPartner) {
    redirect("/p");
  }

  return (
    <div className="min-h-dvh nd-nebula text-white flex flex-col">
      <main className="flex-1 pb-[72px]">{children}</main>
      <LocationTracker />
      <TabBar />
    </div>
  );
}

export default function FanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-dvh nd-nebula" />}>
      <FanShell>{children}</FanShell>
    </Suspense>
  );
}
