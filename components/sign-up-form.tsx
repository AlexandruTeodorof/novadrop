"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export function SignUpForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/confirm`,
        },
      });
      if (error) throw error;
      if (data.session) {
        window.location.href = "/onboarding";
        return;
      }
      setSent(true);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  if (sent) {
    return (
      <div className={cn("flex flex-col gap-6 items-center", className)} {...props}>
        <Image
          src="/brand/novadrop-logo_white-pink.svg"
          alt="Novadrop"
          width={180}
          height={48}
          priority
          className="h-10 w-auto"
        />
        <div className="nd-card p-6 text-center">
          <p className="nd-h2 mb-2">Check your email</p>
          <p className="nd-small">
            We sent a confirmation link to <span className="text-white font-medium">{email}</span>.
            <br />Tap it, then come back to the app.
          </p>
        </div>
        <Link href="/auth/login" className="nd-small text-nd-nova hover:text-nd-pulsar">
          Already confirmed? Sign in
        </Link>
        <p className="nd-small text-center opacity-50">
          Demo &mdash; fictional partners and artists
        </p>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {/* Header */}
      <div className="flex flex-col items-center gap-3">
        <Image
          src="/brand/novadrop-logo_white-pink.svg"
          alt="Novadrop"
          width={180}
          height={48}
          priority
          className="h-10 w-auto"
        />
        <p className="nd-small">Join the festival</p>
      </div>

      <div className="nd-card p-6">
        <form onSubmit={handleSignUp}>
          <div className="flex flex-col gap-5">
            <div>
              <label htmlFor="email" className="nd-label text-white/60 mb-1.5 block">
                Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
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
                minLength={6}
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
              {isLoading ? "Creating account…" : "JOIN"}
            </button>
          </div>
        </form>
      </div>

      <div className="flex flex-col gap-2 text-center">
        <p className="nd-small">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-nd-nova hover:text-nd-pulsar">
            Sign in
          </Link>
        </p>
        <p className="nd-small text-white/30">
          Partner?{" "}
          <Link href="/auth/login" className="text-nd-nova hover:text-nd-pulsar">
            Partner sign-in
          </Link>
        </p>
      </div>

      <p className="nd-small text-center opacity-50">
        Demo &mdash; fictional partners and artists
      </p>
    </div>
  );
}
