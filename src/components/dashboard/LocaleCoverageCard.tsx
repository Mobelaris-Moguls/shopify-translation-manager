import { getLocaleFlag } from "@/lib/shopify/types";

interface LocaleCoverageCardProps {
  locale: string;
  localeName: string;
  percentage: number;
  total: number;
  complete: number;
  missing: number;
}

const RADIUS = 28;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function getStatusColor(pct: number) {
  if (pct >= 80) return "#22d3a6"; // teal
  if (pct >= 40) return "#f59e0b"; // amber
  return "#ef4444"; // red
}

export function LocaleCoverageCard({
  locale,
  localeName,
  percentage,
  total,
  complete,
  missing,
}: LocaleCoverageCardProps) {
  const offset = CIRCUMFERENCE - (percentage / 100) * CIRCUMFERENCE;
  const color = getStatusColor(percentage);

  return (
    <div className="rounded-lg border border-border bg-card p-4 flex items-center gap-4 hover:border-primary/40 transition-colors">
      {/* Circular progress ring */}
      <div className="relative flex-shrink-0">
        <svg width="72" height="72" className="-rotate-90">
          <circle
            cx="36"
            cy="36"
            r={RADIUS}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            className="text-muted/30"
          />
          <circle
            cx="36"
            cy="36"
            r={RADIUS}
            fill="none"
            stroke={color}
            strokeWidth="4"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.5s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center rotate-0">
          <span className="text-base font-bold" style={{ color }}>
            {percentage}%
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-base">{getLocaleFlag(locale)}</span>
          <span className="font-semibold text-sm truncate">{localeName}</span>
        </div>
        <div className="text-xs text-muted-foreground font-mono">{locale}</div>
        <div className="mt-1.5 flex gap-3 text-xs">
          <span className="text-teal-400">{complete} done</span>
          <span className="text-red-400">{missing} missing</span>
        </div>
      </div>
    </div>
  );
}
