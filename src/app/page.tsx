import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { StatusBadge, StatCell } from "@/components/ui";

const METHOD = [
  {
    tag: "01. Diagnostic",
    title: "Measure with precision",
    body: "A timed diagnostic maps your accuracy across every SAT Math domain — no guessing where you stand.",
  },
  {
    tag: "02. Optimized Plan",
    title: "Target the weak points",
    body: "The Lab ranks your error patterns and routes practice to the skills that move your score the most.",
  },
  {
    tag: "03. Targeted Drills",
    title: "Iterate to mastery",
    body: "Short, focused modules with full worked solutions turn recurring mistakes into reliable points.",
  },
];

const COMPARE = [
  ["Feedback loop", "Instant, per-skill", "Weekly, generic"],
  ["Practice source", "Domain-tagged bank", "Random worksheets"],
  ["Score model", "Data-driven estimate", "Gut feel"],
  ["Time to insight", "Minutes", "Weeks"],
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" />
        <div
          className="pointer-events-none absolute left-1/2 top-[-10%] h-[420px] w-[820px] -translate-x-1/2 rounded-full opacity-30 blur-[120px]"
          style={{ background: "radial-gradient(circle, var(--color-primary), transparent 70%)" }}
        />
        <div className="relative mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 sm:py-28">
          <div className="flex justify-center">
            <StatusBadge>System Online: Version 4.0 Stable</StatusBadge>
          </div>
          <h1 className="mt-8 font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
            Optimize Your Math Score
            <br />
            <span className="text-primary text-glow">with Precision AI.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Kamalyan SAT Lab transforms test preparation into a mechanical engineering
            discipline. No generic advice. No fluff. Just data-driven, step-by-step
            mathematical optimization.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/signup" className="btn btn-primary px-7 py-3 text-base">
              Enter the Lab
            </Link>
            <Link href="#method" className="btn btn-ghost px-7 py-3 text-base">
              ▶ See Performance Specs
            </Link>
          </div>
        </div>

        {/* Terminal output card */}
        <div className="relative mx-auto max-w-4xl px-4 pb-16 sm:px-6">
          <div className="card overflow-hidden">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-red/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-green/80" />
              <span className="ml-3 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-faint">
                terminal_output_01: diagnostic_overview
              </span>
            </div>
            <div className="grid grid-cols-2 gap-6 p-6 sm:grid-cols-4">
              <StatCell label="Error Margin" value="-2.4%" sub="Efficiency optimized +12%" tone="green" />
              <StatCell label="Active Sessions" value="08" sub="This week" tone="primary" />
              <StatCell label="Skills Mastered" value="42" sub="of 61 tracked" tone="foreground" />
              <StatCell label="Projected Math" value="760" sub="200–800 scale" tone="magenta" />
            </div>
          </div>
        </div>
      </section>

      {/* The Lab Method */}
      <section id="method" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <p className="mono-label">The Lab Method</p>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
            Prep engineered like a system
          </h2>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {METHOD.map((m) => (
            <div key={m.tag} className="card p-6">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-primary">{m.tag}</p>
              <h3 className="mt-3 font-display text-xl font-semibold">{m.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{m.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison */}
      <section className="border-y border-border bg-surface/40">
        <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
          <div className="text-center">
            <p className="mono-label">Engineering vs. Traditional Prep</p>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">A measurable difference</h2>
          </div>
          <div className="mt-10 overflow-hidden rounded-xl border border-border">
            <div className="grid grid-cols-3 border-b border-border bg-surface-2 px-5 py-3 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-faint">
              <span>Metric</span>
              <span className="text-primary">Kamalyan Lab</span>
              <span>Traditional</span>
            </div>
            {COMPARE.map(([metric, lab, trad], i) => (
              <div
                key={metric}
                className={`grid grid-cols-3 px-5 py-4 text-sm ${i % 2 ? "bg-surface/30" : ""}`}
              >
                <span className="text-muted">{metric}</span>
                <span className="font-medium text-foreground">{lab}</span>
                <span className="text-faint">{trad}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6">
        <h2 className="font-display text-3xl font-bold sm:text-4xl">
          Ready to optimize your potential?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-muted">
          Create a free account and run your first diagnostic in minutes. No card required.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/signup" className="btn btn-primary px-7 py-3 text-base">
            Start for free
          </Link>
          <Link href="/login" className="btn btn-ghost px-7 py-3 text-base">
            I already have an account
          </Link>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-faint sm:flex-row sm:px-6">
          <span>© {new Date().getFullYear()} Kamalyan SAT Lab</span>
          <span className="font-mono text-[0.65rem] uppercase tracking-[0.14em]">
            Practice scores are approximations, not official College Board predictions.
          </span>
        </div>
      </footer>
    </div>
  );
}
