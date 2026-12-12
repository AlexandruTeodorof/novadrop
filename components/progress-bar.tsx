import { cn } from "@/lib/utils";

interface ProgressBarProps {
  current: number;
  max: number;
  color?: string;
  className?: string;
}

export function ProgressBar({
  current,
  max,
  color = "var(--pink)",
  className,
}: ProgressBarProps) {
  const pct = max > 0 ? Math.min(100, (current / max) * 100) : 0;

  return (
    <div
      className={cn(
        "h-2 w-full rounded-full bg-muted overflow-hidden",
        className,
      )}
    >
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  );
}
