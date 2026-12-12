"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import Link from "next/link";

export function LandingPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function joinAsFan() {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInAnonymously();
    if (error) {
      setLoading(false);
      return;
    }
    router.push("/onboarding");
  }

  return (
    <main className="min-h-dvh flex flex-col items-center justify-center px-6">
      <div className="flex flex-col items-center gap-8 max-w-sm w-full">
        <div className="flex flex-col items-center gap-3">
          <Sparkles className="w-10 h-10 text-[var(--pink)]" />
          <h1 className="text-5xl font-bold tracking-tight text-[var(--pink)]">
            Novadrop
          </h1>
          <p className="text-muted-foreground text-lg text-center">
            The festival experience app
          </p>
        </div>

        <div className="flex flex-col gap-3 w-full">
          <Button
            onClick={joinAsFan}
            disabled={loading}
            className="h-[52px] text-base font-semibold bg-[var(--pink)] hover:bg-[var(--pink)]/90 text-white rounded-xl"
          >
            {loading ? "Joining..." : "Join as Fan"}
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-[52px] text-base font-semibold border-[var(--pink-border)] text-[var(--pink-border)] hover:bg-[var(--pink)]/10 rounded-xl"
          >
            <Link href="/auth/login">Partner Sign In</Link>
          </Button>
        </div>
      </div>

      <footer className="absolute bottom-6 text-xs text-muted-foreground">
        Demo — fictional partners and artists
      </footer>
    </main>
  );
}
