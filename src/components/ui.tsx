import type { ReactNode } from "react";

/** Pill status badge, e.g. "SYSTEM ONLINE: VERSION 4.0 STABLE". */
export function StatusBadge({
  children,
  tone = "primary",
}: {
  children: ReactNode;
  tone?: "primary" | "green" | "magenta" | "muted";
}) {
  const tones: Record<string, string> = {
    primary: "border-primary/40 text-primary",
    green: "border-green/40 text-green",
    magenta: "border-magenta/40 text-magenta",
    muted: "border-border-strong text-muted",
  };
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border ${tones[tone]} bg-surface/60 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-[0.14em]`}
    >
      <span className={`h-1.5 w-1.5 rounded-full bg-current`} />
      {children}
    </span>
  );
}

export function MonoLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mono-label ${className}`}>{children}</div>;
}

const BAR_COLORS: Record<string, string> = {
  primary: "var(--color-primary)",
  magenta: "var(--color-magenta)",
  green: "var(--color-green)",
  purple: "var(--color-purple)",
  amber: "var(--color-amber)",
  faint: "var(--color-faint)",
};

/** Horizontal accuracy/progress bar with a colored fill. */
export function ProgressBar({
  value,
  color = "primary",
}: {
  value: number;
  color?: keyof typeof BAR_COLORS | string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  const fill = BAR_COLORS[color] ?? BAR_COLORS.primary;
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{
          width: `${pct}%`,
          background: `linear-gradient(90deg, color-mix(in srgb, ${fill} 55%, transparent), ${fill})`,
          boxShadow: `0 0 12px -2px ${fill}`,
        }}
      />
    </div>
  );
}

/** Circular score gauge (SVG). Defaults to the SAT Math 200–800 scale. */
export function ScoreRing({
  value,
  min = 200,
  max = 800,
  delta,
  label,
  size = 190,
}: {
  value: number;
  min?: number;
  max?: number;
  delta?: number;
  label?: string;
  size?: number;
}) {
  const r = size / 2 - 12;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const dash = c * pct;

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-surface-3)" strokeWidth="10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          style={{ filter: "drop-shadow(0 0 8px color-mix(in srgb, var(--color-primary) 70%, transparent))" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-display text-4xl font-bold text-glow">{value}</span>
        {typeof delta === "number" && (
          <span className={`mt-0.5 font-mono text-xs ${delta >= 0 ? "text-green" : "text-red"}`}>
            {delta >= 0 ? "+" : ""}
            {delta} PTS
          </span>
        )}
        {label && <span className="mono-label mt-1">{label}</span>}
      </div>
    </div>
  );
}

/** A labeled stat cell used in terminal-style output rows. */
export function StatCell({
  label,
  value,
  sub,
  tone = "foreground",
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  tone?: "foreground" | "green" | "magenta" | "primary";
}) {
  const tones: Record<string, string> = {
    foreground: "text-foreground",
    green: "text-green",
    magenta: "text-magenta",
    primary: "text-primary",
  };
  return (
    <div className="flex flex-col gap-1">
      <span className="mono-label">{label}</span>
      <span className={`font-display text-2xl font-bold ${tones[tone]}`}>{value}</span>
      {sub && <span className="font-mono text-[0.65rem] text-faint">{sub}</span>}
    </div>
  );
}
