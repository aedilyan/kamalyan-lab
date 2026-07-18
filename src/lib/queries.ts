import { prisma } from "@/lib/prisma";
import { approximateScaledScore, MATH_DOMAINS } from "@/lib/constants";

export type DomainAccuracy = {
  domain: string;
  correct: number;
  total: number;
  pct: number;
};

export type StudentDashboard = Awaited<ReturnType<typeof getStudentDashboard>>;

export async function getStudentDashboard(userId: string) {
  const attempts = await prisma.attempt.findMany({
    where: { userId },
    orderBy: { startedAt: "desc" },
    include: {
      testSet: { select: { title: true, slug: true } },
      answers: { include: { question: { select: { domain: true } } } },
    },
  });

  const completed = attempts.filter((a) => a.status === "COMPLETED");
  const inProgress = attempts.find((a) => a.status === "IN_PROGRESS") ?? null;

  // Accuracy by domain across all completed attempts.
  const domainMap = new Map<string, { correct: number; total: number }>();
  for (const d of MATH_DOMAINS) domainMap.set(d, { correct: 0, total: 0 });

  let totalCorrect = 0;
  let totalAnswered = 0;
  for (const a of completed) {
    for (const ans of a.answers) {
      const dom = ans.question.domain;
      const entry = domainMap.get(dom) ?? { correct: 0, total: 0 };
      entry.total += 1;
      if (ans.isCorrect) entry.correct += 1;
      domainMap.set(dom, entry);
      totalAnswered += 1;
      if (ans.isCorrect) totalCorrect += 1;
    }
  }

  const domainAccuracy: DomainAccuracy[] = [...domainMap.entries()]
    .map(([domain, v]) => ({
      domain,
      correct: v.correct,
      total: v.total,
      pct: v.total ? Math.round((v.correct / v.total) * 100) : 0,
    }))
    .filter((d) => MATH_DOMAINS.includes(d.domain as (typeof MATH_DOMAINS)[number]));

  // Projected scaled score from overall accuracy.
  const projectedScore = approximateScaledScore(totalCorrect, totalAnswered);

  // Score trend (per completed attempt, oldest → newest).
  const scoreTrend = [...completed]
    .reverse()
    .map((a) => ({
      label: a.testSet.title,
      score: a.scaledScore ?? approximateScaledScore(a.correctCount, a.totalQuestions),
      date: a.completedAt ?? a.startedAt,
    }));

  const latest = scoreTrend.at(-1)?.score ?? null;
  const previous = scoreTrend.at(-2)?.score ?? null;
  const delta = latest !== null && previous !== null ? latest - previous : 0;

  // Weakest + strongest domains (only those with data).
  const withData = domainAccuracy.filter((d) => d.total > 0);
  const weakest = [...withData].sort((a, b) => a.pct - b.pct)[0] ?? null;
  const strongest = [...withData].sort((a, b) => b.pct - a.pct)[0] ?? null;

  return {
    attempts,
    completed,
    inProgress,
    domainAccuracy,
    totalCorrect,
    totalAnswered,
    projectedScore,
    scoreTrend,
    latest,
    delta,
    weakest,
    strongest,
    completedCount: completed.length,
  };
}

export async function getPublishedTestSets() {
  return prisma.testSet.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: "asc" },
    include: {
      subject: { select: { name: true } },
      _count: { select: { questions: true } },
    },
  });
}
