"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { DIFFICULTIES, QUESTION_TYPES, ROLES } from "@/lib/constants";

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

const questionSchema = z
  .object({
    domain: z.string().min(1),
    skill: z.string().min(1),
    difficulty: z.enum(DIFFICULTIES),
    type: z.enum(QUESTION_TYPES),
    stem: z.string().min(1),
    explanation: z.string().default(""),
    // MCQ
    choiceA: z.string().optional(),
    choiceB: z.string().optional(),
    choiceC: z.string().optional(),
    choiceD: z.string().optional(),
    correctIndex: z.coerce.number().min(0).max(3).optional(),
    // GRID
    gridAnswer: z.string().optional(),
  })
  .refine(
    (d) =>
      d.type === "GRID"
        ? !!d.gridAnswer?.trim()
        : [d.choiceA, d.choiceB, d.choiceC, d.choiceD].every((c) => !!c?.trim()) && d.correctIndex !== undefined,
    { message: "Provide all four choices and mark the correct one (MCQ), or a grid answer (GRID)." },
  );

async function getMathSubjectId() {
  const subject =
    (await prisma.subject.findUnique({ where: { slug: "math" } })) ??
    (await prisma.subject.findFirst());
  if (subject) return subject.id;
  const created = await prisma.subject.create({ data: { name: "SAT Math", slug: "math" } });
  return created.id;
}

function parseQuestionForm(formData: FormData) {
  return questionSchema.parse({
    domain: formData.get("domain"),
    skill: formData.get("skill"),
    difficulty: formData.get("difficulty"),
    type: formData.get("type"),
    stem: formData.get("stem"),
    explanation: formData.get("explanation") ?? "",
    choiceA: formData.get("choiceA") ?? undefined,
    choiceB: formData.get("choiceB") ?? undefined,
    choiceC: formData.get("choiceC") ?? undefined,
    choiceD: formData.get("choiceD") ?? undefined,
    correctIndex: formData.get("correctIndex") ?? undefined,
    gridAnswer: formData.get("gridAnswer") ?? undefined,
  });
}

export async function createQuestion(formData: FormData) {
  await requireAdmin();
  const data = parseQuestionForm(formData);
  const subjectId = await getMathSubjectId();

  await prisma.question.create({
    data: {
      subjectId,
      domain: data.domain,
      skill: data.skill,
      difficulty: data.difficulty,
      type: data.type,
      stem: data.stem,
      explanation: data.explanation ?? "",
      gridAnswer: data.type === "GRID" ? data.gridAnswer : null,
      choices:
        data.type === "MCQ"
          ? {
              create: [data.choiceA, data.choiceB, data.choiceC, data.choiceD].map((text, i) => ({
                order: i,
                text: text ?? "",
                isCorrect: i === data.correctIndex,
              })),
            }
          : undefined,
    },
  });

  revalidatePath("/admin/questions");
  redirect("/admin/questions");
}

export async function updateQuestion(id: string, formData: FormData) {
  await requireAdmin();
  const data = parseQuestionForm(formData);

  await prisma.question.update({
    where: { id },
    data: {
      domain: data.domain,
      skill: data.skill,
      difficulty: data.difficulty,
      type: data.type,
      stem: data.stem,
      explanation: data.explanation ?? "",
      gridAnswer: data.type === "GRID" ? data.gridAnswer : null,
    },
  });

  // Rebuild choices from scratch to keep it simple + consistent.
  await prisma.choice.deleteMany({ where: { questionId: id } });
  if (data.type === "MCQ") {
    await prisma.choice.createMany({
      data: [data.choiceA, data.choiceB, data.choiceC, data.choiceD].map((text, i) => ({
        questionId: id,
        order: i,
        text: text ?? "",
        isCorrect: i === data.correctIndex,
      })),
    });
  }

  revalidatePath("/admin/questions");
  redirect("/admin/questions");
}

export async function deleteQuestion(id: string) {
  await requireAdmin();
  await prisma.question.delete({ where: { id } });
  revalidatePath("/admin/questions");
}

// --- Test sets -------------------------------------------------------------

const testSetSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD", "MIXED"]),
  durationMin: z.coerce.number().min(1).max(240),
});

export async function createTestSet(formData: FormData) {
  await requireAdmin();
  const data = testSetSchema.parse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    difficulty: formData.get("difficulty"),
    durationMin: formData.get("durationMin"),
  });
  const subjectId = await getMathSubjectId();

  let slug = slugify(data.title);
  if (await prisma.testSet.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;

  const set = await prisma.testSet.create({
    data: {
      title: data.title,
      slug,
      description: data.description ?? "",
      difficulty: data.difficulty,
      durationSec: data.durationMin * 60,
      subjectId,
    },
  });

  revalidatePath("/admin/test-sets");
  redirect(`/admin/test-sets/${set.id}`);
}

export async function updateTestSet(id: string, formData: FormData) {
  await requireAdmin();
  const data = testSetSchema.parse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    difficulty: formData.get("difficulty"),
    durationMin: formData.get("durationMin"),
  });

  await prisma.testSet.update({
    where: { id },
    data: {
      title: data.title,
      description: data.description ?? "",
      difficulty: data.difficulty,
      durationSec: data.durationMin * 60,
    },
  });
  revalidatePath(`/admin/test-sets/${id}`);
}

export async function togglePublish(id: string, publish: boolean) {
  await requireAdmin();
  await prisma.testSet.update({ where: { id }, data: { isPublished: publish } });
  revalidatePath(`/admin/test-sets/${id}`);
  revalidatePath("/admin/test-sets");
}

export async function deleteTestSet(id: string) {
  await requireAdmin();
  await prisma.testSet.delete({ where: { id } });
  revalidatePath("/admin/test-sets");
  redirect("/admin/test-sets");
}

export async function addQuestionToSet(testSetId: string, questionId: string) {
  await requireAdmin();
  const existing = await prisma.testSetQuestion.findUnique({
    where: { testSetId_questionId: { testSetId, questionId } },
  });
  if (existing) return;
  const count = await prisma.testSetQuestion.count({ where: { testSetId } });
  await prisma.testSetQuestion.create({ data: { testSetId, questionId, order: count } });
  revalidatePath(`/admin/test-sets/${testSetId}`);
}

export async function removeQuestionFromSet(testSetId: string, questionId: string) {
  await requireAdmin();
  await prisma.testSetQuestion.deleteMany({ where: { testSetId, questionId } });
  revalidatePath(`/admin/test-sets/${testSetId}`);
}

// --- Users -----------------------------------------------------------------

export async function setUserRole(userId: string, role: string) {
  const admin = await requireAdmin();
  // Prevent an admin from demoting themselves (avoids locking out).
  if (admin.id === userId && role !== ROLES.ADMIN) return;
  if (role !== ROLES.ADMIN && role !== ROLES.STUDENT) return;
  await prisma.user.update({ where: { id: userId }, data: { role } });
  revalidatePath("/admin/users");
}
