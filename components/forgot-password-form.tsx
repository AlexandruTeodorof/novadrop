"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useState } from "react";

export function ForgotPasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleForgotPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/update-password`,
      });
      if (error) throw error;
      setSuccess(true);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg nd-gradient-nova flex items-center justify-center">
            <span className="text-white text-sm font-black">N</span>
          </div>
          <span className="nd-h1 text-white">Novadrop</span>
        </div>
      </div>

      {success ? (
        <div className="nd-card p-6 text-center">
          <h2 className="nd-h2 text-white mb-2">Check your email</h2>
          <p className="nd-body text-white/60">
            If you registered using your email and password, you will receive
            a password reset email.
          </p>
          <Link
            href="/auth/login"
            className="nd-btn nd-btn-secondary w-full mt-4 text-center block"
          >
            BACK TO SIGN IN
          </Link>
        </div>
      ) : (
        <div className="nd-card p-6">
          <p className="nd-small text-white/60 mb-5">
            Enter your email and we&apos;ll send you a link to reset your password.
          </p>
          <form onSubmit={handleForgotPassword}>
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
              {error && <p className="text-sm text-nd-danger">{error}</p>}
              <button
                type="submit"
                className="nd-btn nd-btn-primary w-full"
                disabled={isLoading}
              >
                {isLoading ? "Sending..." : "SEND RESET EMAIL"}
              </button>
            </div>
            <div className="mt-4 text-center nd-small">
              Remember your password?{" "}
              <Link href="/auth/login" className="text-nd-nova hover:text-nd-pulsar">
                Sign in
              </Link>
            </div>
          </form>
        </div>
      )}

      <p className="nd-small text-center opacity-50">
        Demo &mdash; fictional partners and artists
      </p>
    </div>
  );
}
