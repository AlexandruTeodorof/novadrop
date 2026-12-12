"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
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
        <p className="nd-small">Partner sign-in</p>
      </div>

      <div className="nd-card p-6">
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
              <div className="flex items-center mb-1.5">
                <label htmlFor="password" className="nd-label text-white/60">
                  Password
                </label>
              </div>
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
              {isLoading ? "Signing in…" : "SIGN IN"}
            </button>
          </div>
        </form>
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={async () => {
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
          }}
          disabled={isLoading}
          className="nd-btn nd-btn-secondary w-full"
        >
          {isLoading ? "Joining..." : "LOGIN AS FAN"}
        </button>
        <p className="nd-small text-center">
          Not registered yet?{" "}
          <Link href="/auth/sign-up" className="text-nd-nova hover:text-nd-pulsar">
            Join here
          </Link>
        </p>
      </div>

      <p className="nd-small text-center opacity-50">
        Demo &mdash; fictional partners and artists
      </p>
    </div>
  );
}
