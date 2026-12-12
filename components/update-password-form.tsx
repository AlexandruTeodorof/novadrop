"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function UpdatePasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleUpdatePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.updateUser({ password });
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
      <div className="flex flex-col items-center gap-3">
        <Image
          src="/brand/novadrop-logo_white-pink.svg"
          alt="Novadrop"
          width={180}
          height={48}
          priority
          className="h-10 w-auto"
        />
        <p className="nd-small">Reset your password</p>
      </div>

      <div className="nd-card p-6">
        <form onSubmit={handleUpdatePassword}>
          <div className="flex flex-col gap-5">
            <div>
              <label htmlFor="password" className="nd-label text-white/60 mb-1.5 block">
                New password
              </label>
              <input
                id="password"
                type="password"
                placeholder="New password"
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
              {isLoading ? "Saving..." : "SAVE NEW PASSWORD"}
            </button>
          </div>
        </form>
      </div>

      <p className="nd-small text-center opacity-50">
        Demo &mdash; fictional partners and artists
      </p>
    </div>
  );
}
