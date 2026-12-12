import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getMyProfile, getFeed } from "@/lib/server/actions";
import { OnboardingForm } from "../(fan)/onboarding-form";

async function OnboardingLoader() {
  const profile = await getMyProfile();

  if (profile.ok && !profile.data.isPartner) {
    const fan = profile.data;
    if (fan.nickname) {
      redirect("/feed");
    }
  }

  if (profile.ok && profile.data.isPartner) {
    redirect("/p");
  }

  const feed = await getFeed();
  const schedule = feed.ok ? feed.data.schedule : [];

  return (
    <div className="min-h-dvh nd-nebula text-white">
      <OnboardingForm schedule={schedule} />
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh nd-nebula" />}>
      <OnboardingLoader />
    </Suspense>
  );
}
