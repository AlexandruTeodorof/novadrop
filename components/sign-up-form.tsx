"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SignUpForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    if (password !== repeatPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
        },
      });
      if (error) throw error;
      router.push("/auth/sign-up-success");
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg nd-gradient-nova flex items-center justify-center">
            <span className="text-white text-sm font-black">N</span>
          </div>
          <span className="nd-h1 text-white">Novadrop</span>
        </div>
        <p className="nd-small">Create a partner account</p>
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
            <div>
              <label htmlFor="repeat-password" className="nd-label text-white/60 mb-1.5 block">
                Repeat Password
              </label>
              <input
                id="repeat-password"
                type="password"
                required
                value={repeatPassword}
                onChange={(e) => setRepeatPassword(e.target.value)}
                className="nd-input"
              />
            </div>
            {error && <p className="text-sm text-nd-danger">{error}</p>}
            <button
              type="submit"
              className="nd-btn nd-btn-primary w-full"
              disabled={isLoading}
            >
              {isLoading ? "Creating account..." : "SIGN UP"}
            </button>
          </div>
          <div className="mt-4 text-center nd-small">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-nd-nova hover:text-nd-pulsar">
              Sign in
            </Link>
          </div>
        </form>
      </div>

      <p className="nd-small text-center opacity-50">
        Demo &mdash; fictional partners and artists
      </p>
    </div>
  );
}
