"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export function LandingPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function joinAsFan() {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInAnonymously();
    if (authError) {
      setError("Could not join. Try again.");
      setLoading(false);
      return;
    }
    router.push("/");
  }

  return (
    <main className="min-h-dvh nd-nebula flex flex-col items-center justify-center px-6">
      <div className="flex flex-col items-center gap-10 max-w-[430px] w-full">
        {/* Brand mark */}
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl nd-gradient-nova flex items-center justify-center">
            <span className="text-white text-3xl font-black">N</span>
          </div>
          <h1 className="nd-display text-white">Novadrop</h1>
          <p className="nd-body text-white/60 text-center">
            Catch drops. Complete quests.<br />
            Own the festival.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={joinAsFan}
            disabled={loading}
            className="nd-btn nd-btn-primary w-full text-base h-[52px]"
          >
            {loading ? "Joining..." : "JOIN AS FAN"}
          </button>
          <Link
            href="/auth/login"
            className="nd-btn nd-btn-secondary w-full text-base h-[52px] text-center"
          >
            PARTNER SIGN IN
          </Link>
        </div>

        {error && (
          <p className="nd-small text-nd-danger text-center">{error}</p>
        )}
      </div>

      <footer className="absolute bottom-6">
        <p className="nd-small opacity-50">
          Demo &mdash; fictional partners and artists
        </p>
      </footer>
    </main>
  );
}
