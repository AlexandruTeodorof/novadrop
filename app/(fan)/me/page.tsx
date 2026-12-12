import { Suspense } from "react";
import { getMyProfile } from "@/lib/server/actions";
import { redirect } from "next/navigation";
import { ProfileClient } from "./profile-client";

async function MeLoader() {
  const result = await getMyProfile();

  if (!result.ok) redirect("/");
  if (result.data.isPartner) redirect("/p");
  if (!result.data.nickname) redirect("/");

  return <ProfileClient fan={result.data} />;
}

export default function MePage() {
  return (
    <Suspense fallback={<div className="px-4 pt-6"><p className="nd-small">Loading...</p></div>}>
      <MeLoader />
    </Suspense>
  );
}
