import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { ATTEMPT_STATUS, CHOICE_LABELS } from "@/lib/constants";
import { ScoreRing } from "@/components/ui";
import { Icon } from "@/components/icons";

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();

  const attempt = await prisma.attempt.findUnique({
    where: { id },
    include: {
      testSet: {
        include: {
          questions: {
            orderBy: { order: "asc" },
            include: {
              question: {
                include: { choices: { orderBy: { order: "asc" } } },
              },
            },
          },
        },
      },
      answers: true,
    },
  });

  if (!attempt || attempt.userId !== user.id) redirect("/practice");
  if (attempt.status !== ATTEMPT_STATUS.COMPLETED) redirect(`/practice/attempt/${id}`);

  const answerByQ = new Map(attempt.answers.map((a) => [a.questionId, a]));
  const total = attempt.testSet.questions.length;
  const correct = attempt.correctCount;
  const accuracy = total ? Math.round((correct / total) * 100) : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-8">
      {/* Score summary */}
      <div className="card flex flex-col items-center gap-6 p-8 sm:flex-row sm:justify-between">
        <div>
          <p className="mono-label">Session Complete</p>
          <h1 className="mt-1.5 font-display text-3xl font-bold">{attempt.testSet.title}</h1>
          <div className="mt-4 flex gap-8">
            <div>
              <p className="mono-label">Correct</p>
              <p className="mt-1 font-display text-2xl font-bold text-green">
                {correct}/{total}
              </p>
            </div>
            <div>
              <p className="mono-label">Accuracy</p>
              <p className="mt-1 font-display text-2xl font-bold text-primary">{accuracy}%</p>
            </div>
          </div>
          <div className="mt-6 flex gap-3">
            <Link href="/practice" className="btn btn-ghost">
              Back to practice
            </Link>
            <Link href="/dashboard" className="btn btn-primary">
              Go to dashboard
            </Link>
          </div>
        </div>
        <ScoreRing value={attempt.scaledScore ?? 200} label="Projected Math" />
      </div>

      {/* Per-question breakdown */}
      <h2 className="mt-10 font-display text-xl font-bold">Question Review</h2>
      <div className="mt-4 flex flex-col gap-4">
        {attempt.testSet.questions.map((link, i) => {
          const q = link.question;
          const ans = answerByQ.get(q.id);
          const wasCorrect = ans?.isCorrect ?? false;
          const answered = q.type === "GRID" ? !!ans?.gridValue?.trim() : !!ans?.selectedChoiceId;

          return (
            <div key={q.id} className="card p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="mono-label">
                    Question {i + 1} · {q.domain}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold leading-relaxed">{q.stem}</h3>
                </div>
                <span
                  className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[0.6rem] uppercase tracking-[0.12em] ${
                    wasCorrect
                      ? "border-green/40 text-green"
                      : answered
                        ? "border-red/40 text-red"
                        : "border-border-strong text-faint"
                  }`}
                >
                  {wasCorrect ? <Icon.check width={13} /> : <Icon.x width={13} />}
                  {wasCorrect ? "Correct" : answered ? "Incorrect" : "Skipped"}
                </span>
              </div>

              {q.type === "MCQ" ? (
                <div className="mt-4 flex flex-col gap-2">
                  {q.choices.map((c) => {
                    const isSelected = ans?.selectedChoiceId === c.id;
                    const isCorrectChoice = c.isCorrect;
                    return (
                      <div
                        key={c.id}
                        className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm ${
                          isCorrectChoice
                            ? "border-green/50 bg-green/10"
                            : isSelected
                              ? "border-red/50 bg-red/10"
                              : "border-border"
                        }`}
                      >
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded font-mono text-xs font-bold text-muted">
                          {CHOICE_LABELS[c.order]}
                        </span>
                        <span className="flex-1">{c.text}</span>
                        {isCorrectChoice && <Icon.check width={16} className="text-green" />}
                        {isSelected && !isCorrectChoice && <Icon.x width={16} className="text-red" />}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-4 flex flex-wrap gap-6 text-sm">
                  <div>
                    <p className="mono-label">Your answer</p>
                    <p className={`mt-1 font-mono text-lg ${wasCorrect ? "text-green" : "text-red"}`}>
                      {ans?.gridValue?.trim() || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="mono-label">Accepted answer</p>
                    <p className="mt-1 font-mono text-lg text-green">{q.gridAnswer}</p>
                  </div>
                </div>
              )}

              <div className="mt-4 rounded-lg border border-border bg-surface-2/60 p-4">
                <p className="mono-label text-primary">Solution</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{q.explanation}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
