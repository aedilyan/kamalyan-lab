import Link from "next/link";

/** Kamalyan SAT Lab wordmark + monogram. */
export function Logo({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5">
      <span className="relative grid h-8 w-8 place-items-center rounded-lg border border-primary/40 bg-primary/10">
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" aria-hidden>
          {/* stylized "K" / lab-flask hybrid */}
          <path
            d="M6 3v18M6 12l7-9M6 12l8 9"
            stroke="var(--color-primary)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="17.5" cy="6.5" r="1.6" fill="var(--color-magenta)" />
        </svg>
        <span className="pointer-events-none absolute inset-0 rounded-lg opacity-0 blur-md transition-opacity group-hover:opacity-100 bg-primary/20" />
      </span>
      {!compact && (
        <span className="font-display text-[1.05rem] font-bold tracking-tight text-foreground">
          Kamalyan <span className="text-primary">SAT Lab</span>
        </span>
      )}
    </Link>
  );
}
