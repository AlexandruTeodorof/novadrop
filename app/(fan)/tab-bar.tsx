"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Map, Ticket, User } from "lucide-react";

const tabs = [
  { href: "/feed", label: "Home", icon: Home },
  { href: "/map", label: "Map", icon: Map },
  { href: "/code", label: "Codes", icon: Ticket },
  { href: "/me", label: "Me", icon: User },
] as const;

export function TabBar() {
  const pathname = usePathname();

  if (pathname === "/" || pathname === "/onboarding") return null;

  return (
    <nav className="nd-tabbar">
      {tabs.map(({ href, label, icon: Icon }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={active ? "active" : ""}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
