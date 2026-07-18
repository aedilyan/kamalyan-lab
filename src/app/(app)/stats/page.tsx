import { requireUser } from "@/lib/auth-helpers";
import { getStudentDashboard } from "@/lib/queries";
import { PageHeader } from "@/components/page-header";
import { ProgressBar } from "@/components/ui";

const DOMAIN_COLORS: Record<string, string> = {
  Algebra: "primary",
  "Advanced Math": "magenta",
  "Problem-Solving and Data Analysis": "green",
  "Geometry and Trigonometry": "purple",
};

function fmtDate(d: Date) {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default async function StatsPage() {
  const user = await requireUser();
  const data = await getStudentDashboard(user.id);

  const maxScore = 800;
  const trend = data.scoreTrend;

  return (
    <div>
      <PageHeader
        eyebrow="Performance Analytics"
        title="Your statistics"
        description="Score trajectory, domain accuracy, and a full log of your practice sessions."
      />

      <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-3">
        {/* Score trend */}
        <div className="card p-6 lg:col-span-2">
          <p className="mono-label">Score Trajectory</p>
          <p className="mb-6 font-mono text-[0.65rem] text-faint">PROJECTED MATH SCORE (200–800) PER SESSION</p>
          {trend.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted">
              Complete a practice set to start tracking your score trajectory.
            </p>
          ) : (
            <div className="flex items-end gap-3" style={{ height: 200 }}>
              {trend.map((t, i) => {
                const h = Math.max(6, (t.score / maxScore) * 100);
                return (
                  <div key={i} className="flex flex-1 flex-col items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">{t.score}</span>
                    <div
                      className="w-full max-w-[48px] rounded-t-md"
                      style={{
                        height: `${h}%`,
                        background: "linear-gradient(180deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 20%, transparent))",
                        boxShadow: "0 0 18px -4px var(--color-primary)",
                      }}
                    />
                    <span className="max-w-[64px] truncate font-mono text-[0.55rem] uppercase tracking-[0.1em] text-faint">
                      {fmtDate(t.date)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Domain accuracy */}
        <div className="card p-6">
          <p className="mono-label mb-5">Accuracy by Domain</p>
          <div className="flex flex-col gap-5">
            {data.domainAccuracy.map((d) => (
              <div key={d.domain}>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-sm">{d.domain}</span>
                  <span className="font-mono text-xs font-semibold">{d.total ? `${d.pct}%` : "—"}</span>
                </div>
                <ProgressBar value={d.pct} color={DOMAIN_COLORS[d.domain] ?? "primary"} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Attempt log */}
      <div className="px-6 pb-10 sm:px-8">
        <div className="card overflow-hidden">
          <div className="grid grid-cols-12 border-b border-border bg-surface-2 px-5 py-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-faint">
            <span className="col-span-5">Session</span>
            <span className="col-span-2">Date</span>
            <span className="col-span-2">Correct</span>
            <span className="col-span-2">Score</span>
            <span className="col-span-1 text-right">Status</span>
          </div>
          {data.attempts.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted">No sessions logged yet.</p>
          ) : (
            data.attempts.map((a) => (
              <div key={a.id} className="grid grid-cols-12 items-center border-b border-border px-5 py-3.5 text-sm last:border-0">
                <span className="col-span-5 truncate font-medium">{a.testSet.title}</span>
                <span className="col-span-2 font-mono text-xs text-muted">{fmtDate(a.completedAt ?? a.startedAt)}</span>
                <span className="col-span-2 text-muted">
                  {a.correctCount}/{a.totalQuestions}
                </span>
                <span className="col-span-2 font-display font-bold text-primary">
                  {a.status === "COMPLETED" ? a.scaledScore : "—"}
                </span>
                <span className="col-span-1 text-right">
                  <span
                    className={`font-mono text-[0.55rem] uppercase tracking-[0.1em] ${
                      a.status === "COMPLETED" ? "text-green" : "text-amber"
                    }`}
                  >
                    {a.status === "COMPLETED" ? "Done" : "Active"}
                  </span>
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
