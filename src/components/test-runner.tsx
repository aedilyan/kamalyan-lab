"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { CHOICE_LABELS } from "@/lib/constants";
import { saveAnswer, submitAttempt } from "@/app/(app)/practice/actions";

type RunnerQuestion = {
  id: string;
  index: number;
  domain: string;
  skill: string;
  type: "MCQ" | "GRID";
  stem: string;
  choices: { id: string; order: number; text: string }[];
};

type AnswerState = { selectedChoiceId: string | null; gridValue: string | null; flagged: boolean };

export function TestRunner({
  attemptId,
  title,
  questions,
  initialAnswers,
  deadline,
}: {
  attemptId: string;
  title: string;
  questions: RunnerQuestion[];
  initialAnswers: Record<string, AnswerState>;
  deadline: number;
}) {
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerState>>(() => {
    const base: Record<string, AnswerState> = {};
    for (const q of questions) {
      base[q.id] = initialAnswers[q.id] ?? { selectedChoiceId: null, gridValue: null, flagged: false };
    }
    return base;
  });
  const [remaining, setRemaining] = useState(() => Math.max(0, Math.round((deadline - Date.now()) / 1000)));
  const [showSubmit, setShowSubmit] = useState(false);
  const [isSubmitting, startSubmit] = useTransition();
  const submittedRef = useRef(false);

  const q = questions[current];

  // Countdown
  useEffect(() => {
    const t = setInterval(() => {
      setRemaining(Math.max(0, Math.round((deadline - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(t);
  }, [deadline]);

  const doSubmit = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    startSubmit(() => {
      submitAttempt(attemptId);
    });
  }, [attemptId]);

  // Auto-submit when time runs out
  useEffect(() => {
    if (remaining <= 0 && !submittedRef.current) doSubmit();
  }, [remaining, doSubmit]);

  const persist = useCallback(
    (questionId: string, next: AnswerState) => {
      // Fire-and-forget save; UI already reflects the change optimistically.
      saveAnswer({
        attemptId,
        questionId,
        selectedChoiceId: next.selectedChoiceId,
        gridValue: next.gridValue,
        flagged: next.flagged,
      }).catch(() => {});
    },
    [attemptId],
  );

  const selectChoice = (choiceId: string) => {
    const next = { ...answers[q.id], selectedChoiceId: choiceId };
    setAnswers((prev) => ({ ...prev, [q.id]: next }));
    persist(q.id, next);
  };

  const setGrid = (value: string) => {
    setAnswers((prev) => ({ ...prev, [q.id]: { ...prev[q.id], gridValue: value } }));
  };

  const commitGrid = () => {
    persist(q.id, answers[q.id]);
  };

  const toggleFlag = () => {
    const next = { ...answers[q.id], flagged: !answers[q.id].flagged };
    setAnswers((prev) => ({ ...prev, [q.id]: next }));
    persist(q.id, next);
  };

  const answeredCount = useMemo(
    () =>
      questions.filter((qq) => {
        const a = answers[qq.id];
        return qq.type === "GRID" ? !!a.gridValue?.trim() : !!a.selectedChoiceId;
      }).length,
    [answers, questions],
  );

  const mmss = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
  const lowTime = remaining <= 60;

  const isAnswered = (qq: RunnerQuestion) => {
    const a = answers[qq.id];
    return qq.type === "GRID" ? !!a.gridValue?.trim() : !!a.selectedChoiceId;
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      {/* Top bar */}
      <header className="flex h-16 items-center justify-between border-b border-border px-4 sm:px-6">
        <div className="min-w-0">
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-faint">Practice Session</p>
          <p className="truncate font-display text-sm font-semibold">{title}</p>
        </div>

        <div
          className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-sm ${
            lowTime ? "border-red/50 text-red" : "border-border-strong text-foreground"
          }`}
        >
          <Icon.clock width={16} />
          <span className="tabular-nums">{mmss}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => router.push("/practice")}
            className="hidden text-sm text-muted hover:text-foreground sm:block"
          >
            Exit
          </button>
          <button onClick={() => setShowSubmit(true)} className="btn btn-primary py-2">
            Submit
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Question area */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col overflow-y-auto px-4 py-8 sm:px-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="mono-label text-primary">
                  Question {current + 1} / {questions.length}
                </p>
                <p className="mt-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-faint">
                  {q.domain} · {q.skill}
                </p>
              </div>
              <button
                onClick={toggleFlag}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors ${
                  answers[q.id].flagged
                    ? "border-amber/50 bg-amber/10 text-amber"
                    : "border-border text-muted hover:text-foreground"
                }`}
              >
                <Icon.flag width={14} />
                {answers[q.id].flagged ? "Flagged" : "Flag"}
              </button>
            </div>

            <h2 className="mt-6 font-display text-xl font-semibold leading-relaxed sm:text-2xl">{q.stem}</h2>

            {q.type === "MCQ" ? (
              <div className="mt-8 flex flex-col gap-3">
                {q.choices.map((c) => {
                  const selected = answers[q.id].selectedChoiceId === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => selectChoice(c.id)}
                      className={`flex items-center gap-4 rounded-xl border px-4 py-4 text-left transition-all ${
                        selected
                          ? "border-primary bg-primary/10 text-foreground glow-cyan"
                          : "border-border bg-surface hover:border-border-strong"
                      }`}
                    >
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg font-mono text-sm font-bold ${
                          selected ? "bg-primary text-on-primary" : "bg-surface-2 text-muted"
                        }`}
                      >
                        {CHOICE_LABELS[c.order]}
                      </span>
                      <span className="text-[0.95rem]">{c.text}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-8">
                <label className="mono-label">Your answer</label>
                <input
                  value={answers[q.id].gridValue ?? ""}
                  onChange={(e) => setGrid(e.target.value)}
                  onBlur={commitGrid}
                  placeholder="Enter a numeric answer"
                  inputMode="decimal"
                  className="mt-2 w-full max-w-xs rounded-xl border border-border bg-surface-2 px-4 py-4 font-mono text-lg text-foreground outline-none focus:border-primary"
                />
                <p className="mt-2 font-mono text-[0.65rem] text-faint">
                  Student-produced response · numbers only
                </p>
              </div>
            )}

            {/* Nav */}
            <div className="mt-auto flex items-center justify-between pt-10">
              <button
                onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                disabled={current === 0}
                className="btn btn-ghost"
              >
                Previous
              </button>
              {current === questions.length - 1 ? (
                <button onClick={() => setShowSubmit(true)} className="btn btn-primary">
                  Review &amp; Submit
                </button>
              ) : (
                <button onClick={() => setCurrent((c) => Math.min(questions.length - 1, c + 1))} className="btn btn-primary">
                  Next
                  <Icon.arrowRight width={16} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Palette */}
        <aside className="hidden w-64 shrink-0 flex-col border-l border-border bg-surface/40 p-5 lg:flex">
          <div className="flex items-center justify-between">
            <p className="mono-label">Question Map</p>
            <span className="font-mono text-xs text-primary">
              {answeredCount}/{questions.length}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {questions.map((qq, i) => {
              const answered = isAnswered(qq);
              const flagged = answers[qq.id].flagged;
              const isCurrent = i === current;
              return (
                <button
                  key={qq.id}
                  onClick={() => setCurrent(i)}
                  className={`relative grid h-9 place-items-center rounded-lg font-mono text-xs transition-colors ${
                    isCurrent
                      ? "ring-2 ring-primary"
                      : ""
                  } ${
                    answered
                      ? "bg-primary/20 text-primary"
                      : "bg-surface-2 text-muted hover:bg-surface-3"
                  }`}
                >
                  {i + 1}
                  {flagged && <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-amber" />}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col gap-2 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-faint">
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-primary/20 ring-1 ring-primary/40" /> Answered
            </span>
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-surface-2" /> Unanswered
            </span>
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-amber" /> Flagged
            </span>
          </div>

          <button onClick={() => setShowSubmit(true)} className="btn btn-ghost mt-auto w-full">
            Submit test
          </button>
        </aside>
      </div>

      {/* Submit confirmation */}
      {showSubmit && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-background/80 p-4 backdrop-blur-sm">
          <div className="card w-full max-w-md p-6">
            <p className="mono-label">Confirm Submission</p>
            <h3 className="mt-2 font-display text-xl font-bold">Submit your test?</h3>
            <p className="mt-2 text-sm text-muted">
              You&apos;ve answered <span className="font-semibold text-foreground">{answeredCount}</span> of{" "}
              {questions.length} questions. Once submitted, you&apos;ll see your score and full solutions.
            </p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setShowSubmit(false)} className="btn btn-ghost flex-1" disabled={isSubmitting}>
                Keep working
              </button>
              <button onClick={doSubmit} className="btn btn-primary flex-1" disabled={isSubmitting}>
                {isSubmitting ? "Scoring…" : "Submit now"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
