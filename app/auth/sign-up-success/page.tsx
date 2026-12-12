import Link from "next/link";

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center nd-nebula p-6">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg nd-gradient-nova flex items-center justify-center">
                <span className="text-white text-sm font-black">N</span>
              </div>
              <span className="nd-h1 text-white">Novadrop</span>
            </div>
          </div>
          <div className="nd-card p-6 text-center">
            <h2 className="nd-h2 text-white mb-2">Check your email</h2>
            <p className="nd-body text-white/60 mb-4">
              You&apos;ve successfully signed up. Please check your email to
              confirm your account before signing in.
            </p>
            <Link
              href="/auth/login"
              className="nd-btn nd-btn-secondary w-full text-center block"
            >
              BACK TO SIGN IN
            </Link>
          </div>
          <p className="nd-small text-center opacity-50">
            Demo &mdash; fictional partners and artists
          </p>
        </div>
      </div>
    </div>
  );
}
