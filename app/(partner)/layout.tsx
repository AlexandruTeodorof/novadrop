import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getMyProfile } from "@/lib/server/actions";

async function PartnerShell({ children }: { children: React.ReactNode }) {
  const result = await getMyProfile();

  if (!result.ok) redirect("/auth/login");
  if (!result.data.isPartner) redirect("/feed");

  return (
    <div className="min-h-svh nd-nebula text-white">
      <div className="mx-auto max-w-[430px] px-5">
        {children}
        <footer className="py-6 text-center">
          <p className="nd-small opacity-50">
            Demo &mdash; fictional partners and artists
          </p>
        </footer>
      </div>
    </div>
  );
}

export default function PartnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-svh nd-nebula" />}>
      <PartnerShell>{children}</PartnerShell>
    </Suspense>
  );
}
