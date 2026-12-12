import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { LandingPage } from "@/components/landing-page";

async function HomeLoader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: partner } = await supabase
      .from("partners")
      .select("id")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    if (partner) {
      redirect("/p");
    }

    const { data: fan } = await supabase
      .from("fans")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();

    if (fan) {
      redirect("/feed");
    }

    redirect("/onboarding");
  }

  return <LandingPage />;
}

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-dvh nd-nebula" />}>
      <HomeLoader />
    </Suspense>
  );
}
