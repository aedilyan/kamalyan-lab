"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-helpers";
import { approximateScaledScore, ATTEMPT_STATUS } from "@/lib/constants";

/** Normalize a grid-in answer for comparison (numeric-aware, trimmed). */
function gridMatches(input: string, accepted: string | null): boolean {
  if (!accepted) return false;
  const norm = (s: string) => s.trim().replace(/\s+/g, "");
  const value = norm(input);
  return accepted.split(",").some((a) => {
    const acc = norm(a);
    if (acc === value) return true;
    const an = Number(acc);
    const vn = Number(value);
    return Number.isFinite(an) && Number.isFinite(vn) && an === vn;
  });
}

type QuestionForGrading = {
  type: string;
  gridAnswer: string | null;
  choices: { id: string; isCorrect: boolean }[];
};

function isAnswerCorrect(
  q: QuestionForGrading,
  answer: { selectedChoiceId?: string | null; gridValue?: string | null },
): boolean {
  if (q.type === "GRID") {
    return gridMatches(answer.gridValue ?? "", q.gridAnswer);
  }
  const correct = q.choices.find((c) => c.isCorrect);
  return !!correct && correct.id === answer.selectedChoiceId;
}

/** Start (or resume) an attempt for a test set, then jump into the runner. */
export async function startAttempt(testSetId: string) {
  const user = await requireUser();

  const testSet = await prisma.testSet.findUnique({
    where: { id: testSetId },
    include: { _count: { select: { questions: true } } },
  });
  if (!testSet || !testSet.isPublished) redirect("/practice");

  const existing = await prisma.attempt.findFirst({
    where: { userId: user.id, testSetId, status: ATTEMPT_STATUS.IN_PROGRESS },
  });
  if (existing) redirect(`/practice/attempt/${existing.id}`);

  const attempt = await prisma.attempt.create({
    data: {
      userId: user.id,
      testSetId,
      totalQuestions: testSet._count.questions,
    },
  });
  redirect(`/practice/attempt/${attempt.id}`);
}

/** Persist a single answer (idempotent upsert). Correctness is stored but never returned. */
export async function saveAnswer(input: {
  attemptId: string;
  questionId: string;
  selectedChoiceId?: string | null;
  gridValue?: string | null;
  flagged?: boolean;
}) {
  const user = await requireUser();

  const attempt = await prisma.attempt.findUnique({
    where: { id: input.attemptId },
    select: { userId: true, status: true },
  });
  if (!attempt || attempt.userId !== user.id) return { ok: false };
  if (attempt.status !== ATTEMPT_STATUS.IN_PROGRESS) return { ok: false };

  const question = await prisma.question.findUnique({
    where: { id: input.questionId },
    select: { type: true, gridAnswer: true, choices: { select: { id: true, isCorrect: true } } },
  });
  if (!question) return { ok: false };

  const correct = isAnswerCorrect(question, {
    selectedChoiceId: input.selectedChoiceId,
    gridValue: input.gridValue,
  });

  await prisma.attemptAnswer.upsert({
    where: { attemptId_questionId: { attemptId: input.attemptId, questionId: input.questionId } },
    update: {
      selectedChoiceId: input.selectedChoiceId ?? null,
      gridValue: input.gridValue ?? null,
      flagged: input.flagged ?? false,
      isCorrect: correct,
    },
    create: {
      attemptId: input.attemptId,
      questionId: input.questionId,
      selectedChoiceId: input.selectedChoiceId ?? null,
      gridValue: input.gridValue ?? null,
      flagged: input.flagged ?? false,
      isCorrect: correct,
    },
  });

  return { ok: true };
}

/** Grade the attempt authoritatively on the server and finalize it. */
export async function submitAttempt(attemptId: string) {
  const user = await requireUser();

  const attempt = await prisma.attempt.findUnique({
    where: { id: attemptId },
    include: {
      answers: true,
      testSet: {
        include: {
          questions: {
            include: {
              question: {
                select: {
                  id: true,
                  type: true,
                  gridAnswer: true,
                  choices: { select: { id: true, isCorrect: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!attempt || attempt.userId !== user.id) redirect("/practice");
  if (attempt.status === ATTEMPT_STATUS.COMPLETED) {
    redirect(`/practice/attempt/${attemptId}/review`);
  }

  const answerByQ = new Map(attempt.answers.map((a) => [a.questionId, a]));
  const totalQuestions = attempt.testSet.questions.length;
  let correctCount = 0;

  for (const link of attempt.testSet.questions) {
    const q = link.question;
    const ans = answerByQ.get(q.id);
    if (!ans) continue;
    const correct = isAnswerCorrect(q, { selectedChoiceId: ans.selectedChoiceId, gridValue: ans.gridValue });
    if (correct) correctCount += 1;
    // keep stored correctness consistent
    if (ans.isCorrect !== correct) {
      await prisma.attemptAnswer.update({ where: { id: ans.id }, data: { isCorrect: correct } });
    }
  }

  const scaled = approximateScaledScore(correctCount, totalQuestions);

  await prisma.attempt.update({
    where: { id: attemptId },
    data: {
      status: ATTEMPT_STATUS.COMPLETED,
      completedAt: new Date(),
      totalQuestions,
      correctCount,
      rawScore: correctCount,
      scaledScore: scaled,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/stats");
  redirect(`/practice/attempt/${attemptId}/review`);
}
