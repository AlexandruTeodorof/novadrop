import type { TierName } from "@/lib/contract";
import { cn } from "@/lib/utils";

const tierConfig: Record<TierName, { label: string; color: string; bg: string }> = {
  bronze: {
    label: "Bronze",
    color: "text-orange-400",
    bg: "bg-orange-500/10",
  },
  silver: {
    label: "Silver",
    color: "text-gray-300",
    bg: "bg-white/10",
  },
  gold: {
    label: "Gold",
    color: "text-[var(--gold)]",
    bg: "bg-[var(--gold)]/10",
  },
};

interface TierBadgeProps {
  tier: TierName;
  points?: number;
  className?: string;
}

export function TierBadge({ tier, points, className }: TierBadgeProps) {
  const cfg = tierConfig[tier];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold",
        cfg.bg,
        cfg.color,
        className,
      )}
    >
      {cfg.label}
      {points !== undefined && (
        <span className="opacity-70">{points} pts</span>
      )}
    </span>
  );
}
