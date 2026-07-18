import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { ATTEMPT_STATUS } from "@/lib/constants";
import { TestRunner } from "@/components/test-runner";

export default async function AttemptPage({ params }: { params: Promise<{ id: string }> }) {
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
                select: {
                  id: true,
                  domain: true,
                  skill: true,
                  type: true,
                  stem: true,
                  // NOTE: isCorrect is intentionally excluded so answers can't leak to the client.
                  choices: {
                    orderBy: { order: "asc" },
                    select: { id: true, order: true, text: true },
                  },
                },
              },
            },
          },
        },
      },
      answers: true,
    },
  });

  if (!attempt || attempt.userId !== user.id) redirect("/practice");
  if (attempt.status === ATTEMPT_STATUS.COMPLETED) redirect(`/practice/attempt/${id}/review`);

  const questions = attempt.testSet.questions.map((link, i) => ({
    id: link.question.id,
    index: i,
    domain: link.question.domain,
    skill: link.question.skill,
    type: link.question.type as "MCQ" | "GRID",
    stem: link.question.stem,
    choices: link.question.choices,
  }));

  const answers: Record<
    string,
    { selectedChoiceId: string | null; gridValue: string | null; flagged: boolean }
  > = {};
  for (const a of attempt.answers) {
    answers[a.questionId] = {
      selectedChoiceId: a.selectedChoiceId,
      gridValue: a.gridValue,
      flagged: a.flagged,
    };
  }

  // Deadline for the countdown, derived from the server start time.
  const deadline = new Date(attempt.startedAt).getTime() + attempt.testSet.durationSec * 1000;

  return (
    <TestRunner
      attemptId={attempt.id}
      title={attempt.testSet.title}
      questions={questions}
      initialAnswers={answers}
      deadline={deadline}
    />
  );
}
