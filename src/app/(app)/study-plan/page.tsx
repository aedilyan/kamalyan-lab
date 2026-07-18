import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { getStudentDashboard } from "@/lib/queries";
import { PageHeader } from "@/components/page-header";
import { Icon } from "@/components/icons";

export default async function StudyPlanPage() {
  const user = await requireUser();
  const data = await getStudentDashboard(user.id);

  // Order domains weakest → strongest (untested last) to build the roadmap.
  const ranked = [...data.domainAccuracy].sort((a, b) => {
    if (a.total === 0 && b.total === 0) return 0;
    if (a.total === 0) return 1;
    if (b.total === 0) return -1;
    return a.pct - b.pct;
  });

  return (
    <div>
      <PageHeader
        eyebrow="Adaptive Roadmap"
        title="Your study plan"
        description="A prioritized path to a higher Math score, ordered by where you'll gain the most points."
      />

      <div className="mx-auto max-w-3xl px-6 py-8 sm:px-8">
        <ol className="relative flex flex-col gap-4 border-l border-border pl-8">
          {ranked.map((d, i) => {
            const status =
              d.total === 0 ? "untested" : d.pct < 70 ? "focus" : d.pct < 85 ? "improving" : "strong";
            const tone =
              status === "focus"
                ? "text-magenta border-magenta/50"
                : status === "improving"
                  ? "text-amber border-amber/50"
                  : status === "strong"
                    ? "text-green border-green/50"
                    : "text-faint border-border-strong";
            const label =
              status === "focus"
                ? "Priority focus"
                : status === "improving"
                  ? "Improving"
                  : status === "strong"
                    ? "Strong"
                    : "Not yet tested";

            return (
              <li key={d.domain} className="relative">
                <span
                  className={`absolute -left-[41px] grid h-5 w-5 place-items-center rounded-full border-2 bg-background ${tone}`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                </span>
                <div className="card p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="mono-label">Step {i + 1}</p>
                      <h3 className="mt-1 font-display text-lg font-semibold">{d.domain}</h3>
                    </div>
                    <span className={`rounded-full border px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.12em] ${tone}`}>
                      {label}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted">
                    {d.total === 0
                      ? "Run a diagnostic that includes this domain to calibrate your baseline."
                      : `Current accuracy ${d.pct}% (${d.correct}/${d.total}). ${
                          d.pct < 70
                            ? "Highest-yield area — drill this first."
                            : d.pct < 85
                              ? "Solid progress. A focused set will push you past 85%."
                              : "Maintain with periodic mixed reviews."
                        }`}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 flex justify-center">
          <Link href="/practice" className="btn btn-primary px-6">
            Start next module
            <Icon.arrowRight width={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
