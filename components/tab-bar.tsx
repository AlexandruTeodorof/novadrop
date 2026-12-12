"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, TicketCheck, User } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/feed", label: "Home", icon: House },
  { href: "/codes", label: "Codes", icon: TicketCheck },
  { href: "/me", label: "Me", icon: User },
] as const;

export function TabBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--pink-border)]/20 bg-background/95 backdrop-blur-md">
      <div className="flex items-center justify-around max-w-md mx-auto h-16">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 w-16 h-11 rounded-lg transition-colors",
                active
                  ? "text-[var(--pink)]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
