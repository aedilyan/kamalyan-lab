import { requireUser } from "@/lib/auth-helpers";
import { getPublishedTestSets } from "@/lib/queries";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/page-header";
import { Icon } from "@/components/icons";
import { startAttempt } from "./actions";
import { ATTEMPT_STATUS } from "@/lib/constants";

const DIFF_TONE: Record<string, string> = {
  EASY: "text-green border-green/40",
  MEDIUM: "text-amber border-amber/40",
  HARD: "text-red border-red/40",
  MIXED: "text-primary border-primary/40",
};

function fmtDuration(sec: number) {
  const m = Math.round(sec / 60);
  return `${m} min`;
}

export default async function PracticePage() {
  const user = await requireUser();
  const [sets, inProgress] = await Promise.all([
    getPublishedTestSets(),
    prisma.attempt.findMany({
      where: { userId: user.id, status: ATTEMPT_STATUS.IN_PROGRESS },
      select: { id: true, testSetId: true },
    }),
  ]);
  const inProgressBySet = new Map(inProgress.map((a) => [a.testSetId, a.id]));

  return (
    <div>
      <PageHeader
        eyebrow="Practice Library"
        title="Choose a module"
        description="Timed practice sets across every SAT Math domain. Your answers autosave as you go."
      />

      <div className="grid gap-5 p-6 sm:p-8 md:grid-cols-2">
        {sets.length === 0 && (
          <p className="text-sm text-muted">No published test sets yet. Check back soon.</p>
        )}
        {sets.map((ts) => {
          const resumeId = inProgressBySet.get(ts.id);
          return (
            <div key={ts.id} className="card flex flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold">{ts.title}</h3>
                  <p className="mt-0.5 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-faint">
                    {ts.subject.name}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.12em] ${
                    DIFF_TONE[ts.difficulty] ?? DIFF_TONE.MIXED
                  }`}
                >
                  {ts.difficulty}
                </span>
              </div>

              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{ts.description}</p>

              <div className="mt-5 flex items-center gap-4 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-faint">
                <span className="flex items-center gap-1.5">
                  <Icon.question width={14} /> {ts._count.questions} questions
                </span>
                <span className="flex items-center gap-1.5">
                  <Icon.clock width={14} /> {fmtDuration(ts.durationSec)}
                </span>
              </div>

              <form action={startAttempt.bind(null, ts.id)} className="mt-5">
                <button type="submit" className={`btn w-full ${resumeId ? "btn-ghost" : "btn-primary"}`}>
                  {resumeId ? "Resume attempt" : "Start module"}
                  <Icon.arrowRight width={16} />
                </button>
              </form>
            </div>
          );
        })}
      </div>
    </div>
  );
}
