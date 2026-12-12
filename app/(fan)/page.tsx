import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getMyProfile, getFeed } from "@/lib/server/actions";
import { OnboardingForm } from "./onboarding-form";

async function OnboardingLoader() {
  const profile = await getMyProfile();

  if (profile.ok && !profile.data.isPartner) {
    const fan = profile.data;
    if (fan.nickname) {
      redirect("/feed");
    }
  }

  const feed = await getFeed();
  const schedule = feed.ok ? feed.data.schedule : [];

  return <OnboardingForm schedule={schedule} />;
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div className="px-4 pt-6"><p className="nd-small">Loading...</p></div>}>
      <OnboardingLoader />
    </Suspense>
  );
}
