import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { getStudentDashboard } from "@/lib/queries";
import { PageHeader } from "@/components/page-header";
import { ScoreRing, ProgressBar, StatusBadge } from "@/components/ui";
import { Icon } from "@/components/icons";

const DOMAIN_COLORS: Record<string, string> = {
  Algebra: "primary",
  "Advanced Math": "magenta",
  "Problem-Solving and Data Analysis": "green",
  "Geometry and Trigonometry": "purple",
};

function fmtDate(d: Date) {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default async function DashboardPage() {
  const user = await requireUser();
  const data = await getStudentDashboard(user.id);

  const firstName = (user.name ?? "Researcher").split(" ")[0];
  const insight = buildInsight(data);

  return (
    <div>
      <PageHeader
        eyebrow="Experimental Session · Live"
        title={`Welcome back, ${firstName}`}
        description="Your data-driven overview of SAT Math mastery and next steps."
        actions={
          <Link href="/practice" className="btn btn-primary">
            {data.inProgress ? "Resume session" : "Start practice"}
            <Icon.arrowRight width={16} />
          </Link>
        }
      />

      <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-3">
        {/* Left column */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          {/* AI insight */}
          <div className="card overflow-hidden border-purple/40 p-5">
            <div className="flex items-start gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-purple/15 text-purple">
                <Icon.sparkles width={18} />
              </div>
              <div>
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-purple">AI Tutor Insight</p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground">{insight}</p>
              </div>
            </div>
          </div>

          {/* Continue / predicted score */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="card flex flex-col p-5">
              <p className="mono-label">Next Module</p>
              {data.weakest && data.weakest.total > 0 ? (
                <>
                  <h3 className="mt-2 font-display text-lg font-semibold">{data.weakest.domain}</h3>
                  <p className="mt-1 text-sm text-muted">
                    Your lowest-accuracy domain at {data.weakest.pct}%. Targeted practice here yields the
                    highest score return.
                  </p>
                </>
              ) : (
                <>
                  <h3 className="mt-2 font-display text-lg font-semibold">Run your first diagnostic</h3>
                  <p className="mt-1 text-sm text-muted">
                    Complete a practice set to unlock domain-level insights and a projected score.
                  </p>
                </>
              )}
              <Link href="/practice" className="btn btn-ghost mt-auto w-full">
                Launch module
              </Link>
            </div>

            <div className="card flex flex-col items-center justify-center p-5">
              <p className="mono-label mb-2 self-start">Projected Math Score</p>
              <ScoreRing
                value={data.completedCount ? data.projectedScore : 200}
                delta={data.completedCount ? data.delta : undefined}
                label="200–800 scale"
              />
            </div>
          </div>

          {/* Recent activity */}
          <div className="card p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="mono-label">Recent Activity</p>
              <Link href="/stats" className="text-xs text-primary hover:underline">
                View all
              </Link>
            </div>
            {data.attempts.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted">No attempts yet. Start your first practice set.</p>
            ) : (
              <ul className="divide-y divide-border">
                {data.attempts.slice(0, 5).map((a) => {
                  const score = a.scaledScore;
                  const done = a.status === "COMPLETED";
                  return (
                    <li key={a.id} className="flex items-center justify-between py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{a.testSet.title}</p>
                        <p className="font-mono text-[0.65rem] text-faint">
                          {done ? `Completed ${fmtDate(a.completedAt ?? a.startedAt)}` : "In progress"} ·{" "}
                          {a.correctCount}/{a.totalQuestions} correct
                        </p>
                      </div>
                      {done ? (
                        <span className="font-display text-lg font-bold text-primary">{score}</span>
                      ) : (
                        <Link href={`/practice/attempt/${a.id}`} className="text-xs text-primary hover:underline">
                          Resume
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Right column — Lab Stats */}
        <div className="flex flex-col gap-6">
          <div className="card p-5">
            <div className="mb-1 flex items-center justify-between">
              <p className="mono-label">Lab Stats</p>
              <StatusBadge tone="green">Live</StatusBadge>
            </div>
            <p className="mb-5 font-mono text-[0.65rem] text-faint">ACCURACY BY CATEGORY</p>

            <div className="flex flex-col gap-5">
              {data.domainAccuracy.map((d) => (
                <div key={d.domain}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-sm text-foreground">{d.domain}</span>
                    <span className="font-mono text-xs font-semibold text-foreground">
                      {d.total ? `${d.pct}%` : "—"}
                    </span>
                  </div>
                  <ProgressBar value={d.pct} color={DOMAIN_COLORS[d.domain] ?? "primary"} />
                  <p className="mt-1 font-mono text-[0.6rem] uppercase tracking-[0.1em] text-faint">
                    {d.total ? `${d.correct}/${d.total} correct` : "Untested"}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <p className="mono-label mb-4">Session Summary</p>
            <div className="grid grid-cols-2 gap-4">
              <Summary label="Attempts" value={data.completedCount} />
              <Summary label="Questions" value={data.totalAnswered} />
              <Summary label="Correct" value={data.totalCorrect} tone="green" />
              <Summary
                label="Accuracy"
                value={`${data.totalAnswered ? Math.round((data.totalCorrect / data.totalAnswered) * 100) : 0}%`}
                tone="primary"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Summary({ label, value, tone = "foreground" }: { label: string; value: React.ReactNode; tone?: string }) {
  const tones: Record<string, string> = {
    foreground: "text-foreground",
    green: "text-green",
    primary: "text-primary",
  };
  return (
    <div>
      <p className="mono-label">{label}</p>
      <p className={`mt-1 font-display text-2xl font-bold ${tones[tone]}`}>{value}</p>
    </div>
  );
}

function buildInsight(data: Awaited<ReturnType<typeof getStudentDashboard>>): string {
  if (data.completedCount === 0) {
    return "Welcome to the Lab. Run your first timed diagnostic to establish a baseline — I'll then map your error patterns and recommend the highest-yield modules to focus on.";
  }
  if (data.weakest && data.weakest.total > 0 && data.weakest.pct < 70) {
    return `I noticed a recurring pattern: your accuracy in ${data.weakest.domain} is ${data.weakest.pct}%, below your other domains. A focused 10-minute drill here is the fastest path to points. Want to run one?`;
  }
  if (data.strongest) {
    return `Strong work — ${data.strongest.domain} is your highest domain at ${data.strongest.pct}%. To push your projected score higher, let's shore up the mid-range domains with a mixed diagnostic.`;
  }
  return "Keep the sessions consistent. Short, frequent, targeted practice compounds faster than long cramming blocks.";
}
