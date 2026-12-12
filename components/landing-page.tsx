import Image from "next/image";
import Link from "next/link";

export function LandingPage() {
  return (
    <main className="relative min-h-dvh nd-nebula flex flex-col items-center justify-center px-6">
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
          <Link
            href="/auth/login"
            className="nd-btn nd-btn-primary w-full text-base h-[52px]"
          >
            SIGN IN
          </Link>

          <p className="nd-small text-center text-white/40">
            Don&apos;t have an account?{" "}
            <Link href="/auth/sign-up" className="text-nd-nova hover:text-nd-pulsar">
              Create account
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
