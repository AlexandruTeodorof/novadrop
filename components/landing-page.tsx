"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import Link from "next/link";

export function LandingPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function joinAsFan() {
    setIsLoading(true);
    setError(null);
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInAnonymously();
    if (authError) {
      setError("Could not join. Try again.");
      setIsLoading(false);
      return;
    }
    router.push("/");
  }

  return (
    <main className="min-h-dvh nd-nebula flex flex-col items-center justify-center px-6">
      <div className="flex flex-col items-center gap-10 max-w-[430px] w-full">
        {/* Brand logo with tagline */}
        <Image
          src="/brand/novadrop-logo-tagline_white-pink.png"
          alt="Novadrop — The Festival Experience App"
          width={360}
          height={180}
          priority
          className="w-full max-w-[280px] h-auto"
        />

        {/* Main CTA */}
        <div className="flex flex-col gap-4 w-full">
          <button
            onClick={joinAsFan}
            disabled={isLoading}
            className="nd-btn nd-btn-primary w-full text-base h-[52px]"
          >
            {isLoading ? "Joining..." : "JOIN THE FESTIVAL"}
          </button>

          {error && (
            <p className="nd-small text-nd-danger text-center">{error}</p>
          )}

          <p className="nd-small text-center text-white/40">
            Partner?{" "}
            <Link href="/auth/login" className="text-nd-nova hover:text-nd-pulsar">
              Sign in here
            </Link>
          </p>
        </div>
      </div>

      <footer className="absolute bottom-6">
        <p className="nd-small opacity-50">
          Demo &mdash; fictional partners and artists
        </p>
      </footer>
    </main>
  );
}
