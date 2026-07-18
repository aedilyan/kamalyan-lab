import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

type SeedChoice = { text: string; correct?: boolean };
type SeedQuestion = {
  key: string;
  domain: string;
  skill: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  type: "MCQ" | "GRID";
  stem: string;
  explanation: string;
  choices?: SeedChoice[];
  gridAnswer?: string;
};

// Original practice questions (not sourced from any copyrighted test material).
const QUESTIONS: SeedQuestion[] = [
  {
    key: "q-lin-1",
    domain: "Algebra",
    skill: "Linear equations in one variable",
    difficulty: "EASY",
    type: "MCQ",
    stem: "If 3x + 7 = 22, what is the value of x?",
    explanation: "Subtract 7 from both sides: 3x = 15. Divide by 3: x = 5.",
    choices: [{ text: "3" }, { text: "5", correct: true }, { text: "7" }, { text: "15" }],
  },
  {
    key: "q-lin-2",
    domain: "Algebra",
    skill: "Slope of a line",
    difficulty: "MEDIUM",
    type: "MCQ",
    stem: "A line passes through the points (0, −3) and (2, 5). What is its slope?",
    explanation: "Slope = (5 − (−3)) / (2 − 0) = 8 / 2 = 4.",
    choices: [{ text: "2" }, { text: "3" }, { text: "4", correct: true }, { text: "8" }],
  },
  {
    key: "q-sys-1",
    domain: "Algebra",
    skill: "Systems of linear equations",
    difficulty: "MEDIUM",
    type: "MCQ",
    stem: "If x + y = 10 and x − y = 4, what is the value of x?",
    explanation: "Add the equations: 2x = 14, so x = 7.",
    choices: [{ text: "3" }, { text: "5" }, { text: "7", correct: true }, { text: "10" }],
  },
  {
    key: "q-ineq-1",
    domain: "Algebra",
    skill: "Linear inequalities",
    difficulty: "MEDIUM",
    type: "MCQ",
    stem: "Which of the following is the solution to 5 − 2x > 1?",
    explanation: "5 − 2x > 1 → −2x > −4 → x < 2 (flip the sign when dividing by a negative).",
    choices: [{ text: "x < 2", correct: true }, { text: "x > 2" }, { text: "x < 3" }, { text: "x > −2" }],
  },
  {
    key: "q-quad-1",
    domain: "Advanced Math",
    skill: "Quadratic functions — vertex form",
    difficulty: "MEDIUM",
    type: "MCQ",
    stem: "What are the coordinates of the vertex of the parabola y = (x − 3)² + 2?",
    explanation: "In vertex form y = (x − h)² + k, the vertex is (h, k) = (3, 2).",
    choices: [{ text: "(−3, 2)" }, { text: "(3, 2)", correct: true }, { text: "(3, −2)" }, { text: "(2, 3)" }],
  },
  {
    key: "q-exp-1",
    domain: "Advanced Math",
    skill: "Exponential equations",
    difficulty: "HARD",
    type: "MCQ",
    stem: "If 2ˣ = 32, what is the value of x?",
    explanation: "32 = 2⁵, so x = 5.",
    choices: [{ text: "4" }, { text: "5", correct: true }, { text: "6" }, { text: "16" }],
  },
  {
    key: "q-func-1",
    domain: "Advanced Math",
    skill: "Evaluating functions",
    difficulty: "HARD",
    type: "MCQ",
    stem: "If f(x) = 2x² − 3x + 1, what is f(2)?",
    explanation: "f(2) = 2(4) − 3(2) + 1 = 8 − 6 + 1 = 3.",
    choices: [{ text: "1" }, { text: "3", correct: true }, { text: "5" }, { text: "11" }],
  },
  {
    key: "q-pct-1",
    domain: "Problem-Solving and Data Analysis",
    skill: "Percentages",
    difficulty: "EASY",
    type: "MCQ",
    stem: "What is 20% of 150?",
    explanation: "20% = 0.20, and 0.20 × 150 = 30.",
    choices: [{ text: "15" }, { text: "25" }, { text: "30", correct: true }, { text: "45" }],
  },
  {
    key: "q-ratio-1",
    domain: "Problem-Solving and Data Analysis",
    skill: "Ratios and proportions",
    difficulty: "MEDIUM",
    type: "MCQ",
    stem: "Two quantities are in the ratio 3 : 5. If their total is 40, what is the smaller quantity?",
    explanation: "Total parts = 3 + 5 = 8. Each part = 40 / 8 = 5. Smaller = 3 × 5 = 15.",
    choices: [{ text: "8" }, { text: "15", correct: true }, { text: "24" }, { text: "25" }],
  },
  {
    key: "q-stat-1",
    domain: "Problem-Solving and Data Analysis",
    skill: "Mean of a data set",
    difficulty: "MEDIUM",
    type: "MCQ",
    stem: "What is the mean of the data set {4, 8, 10, 10, 8}?",
    explanation: "Sum = 40, count = 5, mean = 40 / 5 = 8.",
    choices: [{ text: "7" }, { text: "8", correct: true }, { text: "9" }, { text: "10" }],
  },
  {
    key: "q-circle-1",
    domain: "Geometry and Trigonometry",
    skill: "Area of a circle",
    difficulty: "MEDIUM",
    type: "MCQ",
    stem: "What is the area of a circle with radius 6?",
    explanation: "Area = πr² = π(6²) = 36π.",
    choices: [{ text: "12π" }, { text: "18π" }, { text: "36π", correct: true }, { text: "72π" }],
  },
  {
    key: "q-tri-1",
    domain: "Geometry and Trigonometry",
    skill: "Pythagorean theorem",
    difficulty: "MEDIUM",
    type: "MCQ",
    stem: "A right triangle has legs of length 6 and 8. What is the length of the hypotenuse?",
    explanation: "Hypotenuse = √(6² + 8²) = √(36 + 64) = √100 = 10.",
    choices: [{ text: "10", correct: true }, { text: "12" }, { text: "14" }, { text: "48" }],
  },
  {
    key: "q-grid-1",
    domain: "Algebra",
    skill: "Linear equations (student-produced response)",
    difficulty: "MEDIUM",
    type: "GRID",
    stem: "If 4(x − 2) = 12, what is the value of x?",
    explanation: "Divide both sides by 4: x − 2 = 3, so x = 5.",
    gridAnswer: "5",
  },
  {
    key: "q-grid-2",
    domain: "Advanced Math",
    skill: "Solving quadratic equations",
    difficulty: "MEDIUM",
    type: "GRID",
    stem: "If x² = 49 and x > 0, what is the value of x?",
    explanation: "√49 = 7, and since x > 0, x = 7.",
    gridAnswer: "7",
  },
];

const TEST_SETS: { title: string; slug: string; description: string; difficulty: string; durationSec: number; questionKeys: string[] }[] = [
  {
    title: "Algebra Foundations Module",
    slug: "algebra-foundations",
    description: "Core linear equations, systems, and inequalities. A gentle warm-up to calibrate your baseline.",
    difficulty: "EASY",
    durationSec: 900,
    questionKeys: ["q-lin-1", "q-lin-2", "q-sys-1", "q-ineq-1", "q-pct-1", "q-grid-1"],
  },
  {
    title: "Mixed Diagnostic — Module 1",
    slug: "mixed-diagnostic-1",
    description: "A cross-domain diagnostic spanning Advanced Math, Problem-Solving, and Geometry to map your strengths.",
    difficulty: "MIXED",
    durationSec: 1560,
    questionKeys: ["q-quad-1", "q-exp-1", "q-func-1", "q-ratio-1", "q-stat-1", "q-circle-1", "q-tri-1", "q-grid-2"],
  },
];

async function main() {
  console.log("Seeding Kamalyan SAT Lab…");

  // Plans -------------------------------------------------------------------
  const freePlan = await prisma.plan.upsert({
    where: { name: "FREE" },
    update: {},
    create: {
      name: "FREE",
      label: "Lab Access (Free)",
      priceCents: 0,
      interval: "month",
      features: "Full practice library\nAI performance insights\nProgress tracking\nUnlimited attempts",
      isActive: true,
    },
  });

  await prisma.plan.upsert({
    where: { name: "PRO" },
    update: {},
    create: {
      name: "PRO",
      label: "Lab Pro",
      priceCents: 1900,
      interval: "month",
      features: "Everything in Free\nAdaptive full-length tests\n1:1 score projections\nPriority new content",
      isActive: false, // coming soon — payments not wired yet
    },
  });

  // Users -------------------------------------------------------------------
  const adminHash = await bcrypt.hash("admin12345", 10);
  const studentHash = await bcrypt.hash("student12345", 10);

  await prisma.user.upsert({
    where: { email: "admin@kamalyan.dev" },
    update: { role: "ADMIN" },
    create: {
      name: "Lab Admin",
      email: "admin@kamalyan.dev",
      passwordHash: adminHash,
      role: "ADMIN",
      subscription: { create: { planId: freePlan.id, status: "ACTIVE" } },
    },
  });

  await prisma.user.upsert({
    where: { email: "student@kamalyan.dev" },
    update: {},
    create: {
      name: "Sam Student",
      email: "student@kamalyan.dev",
      passwordHash: studentHash,
      role: "STUDENT",
      subscription: { create: { planId: freePlan.id, status: "ACTIVE" } },
    },
  });

  // Subject -----------------------------------------------------------------
  const math = await prisma.subject.upsert({
    where: { slug: "math" },
    update: {},
    create: { name: "SAT Math", slug: "math" },
  });

  // Questions ---------------------------------------------------------------
  const questionIdByKey = new Map<string, string>();
  for (const q of QUESTIONS) {
    // Idempotent by (subject, stem): delete existing with same stem then recreate.
    await prisma.question.deleteMany({ where: { subjectId: math.id, stem: q.stem } });
    const created = await prisma.question.create({
      data: {
        subjectId: math.id,
        domain: q.domain,
        skill: q.skill,
        difficulty: q.difficulty,
        type: q.type,
        stem: q.stem,
        explanation: q.explanation,
        gridAnswer: q.gridAnswer ?? null,
        choices: q.choices
          ? { create: q.choices.map((c, i) => ({ order: i, text: c.text, isCorrect: !!c.correct })) }
          : undefined,
      },
    });
    questionIdByKey.set(q.key, created.id);
  }

  // Test sets ---------------------------------------------------------------
  for (const ts of TEST_SETS) {
    const set = await prisma.testSet.upsert({
      where: { slug: ts.slug },
      update: {
        title: ts.title,
        description: ts.description,
        difficulty: ts.difficulty,
        durationSec: ts.durationSec,
        isPublished: true,
      },
      create: {
        title: ts.title,
        slug: ts.slug,
        description: ts.description,
        subjectId: math.id,
        difficulty: ts.difficulty,
        durationSec: ts.durationSec,
        isPublished: true,
      },
    });

    // Reset ordering links for idempotency.
    await prisma.testSetQuestion.deleteMany({ where: { testSetId: set.id } });
    await prisma.testSetQuestion.createMany({
      data: ts.questionKeys.map((k, i) => ({
        testSetId: set.id,
        questionId: questionIdByKey.get(k)!,
        order: i,
      })),
    });
  }

  console.log("Seed complete.");
  console.log("  Admin:   admin@kamalyan.dev / admin12345");
  console.log("  Student: student@kamalyan.dev / student12345");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
