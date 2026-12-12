"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import Link from "next/link";

export function LandingPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      router.push("/");
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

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
      <div className="flex flex-col items-center gap-8 max-w-[430px] w-full">
        {/* Brand logo with tagline */}
        <Image
          src="/brand/novadrop-logo-tagline_white-pink.png"
          alt="Novadrop — The Festival Experience App"
          width={360}
          height={180}
          priority
          className="w-full max-w-[280px] h-auto"
        />

        {/* Partner login form */}
        <div className="nd-card p-6 w-full">
          <form onSubmit={handleLogin}>
            <div className="flex flex-col gap-5">
              <div>
                <label htmlFor="email" className="nd-label text-white/60 mb-1.5 block">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="nd-input"
                />
              </div>
              <div>
                <label htmlFor="password" className="nd-label text-white/60 mb-1.5 block">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="nd-input"
                />
              </div>
              {error && <p className="text-sm text-nd-danger">{error}</p>}
              <button
                type="submit"
                className="nd-btn nd-btn-primary w-full"
                disabled={isLoading}
              >
                {isLoading ? "Signing in..." : "SIGN IN"}
              </button>
            </div>
          </form>
        </div>

        {/* Fan login + registration */}
        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={joinAsFan}
            disabled={isLoading}
            className="nd-btn nd-btn-secondary w-full"
          >
            LOGIN AS FAN
          </button>
          <p className="nd-small text-center">
            Not registered yet?{" "}
            <Link href="/auth/sign-up" className="text-nd-nova hover:text-nd-pulsar">
              Join here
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
