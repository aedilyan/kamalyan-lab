import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/page-header";
import { QuestionForm, type QuestionDefaults } from "@/components/admin/question-form";
import { updateQuestion } from "../../actions";

export default async function EditQuestionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const question = await prisma.question.findUnique({
    where: { id },
    include: { choices: { orderBy: { order: "asc" } } },
  });
  if (!question) notFound();

  const defaults: QuestionDefaults = {
    domain: question.domain,
    skill: question.skill,
    difficulty: question.difficulty,
    type: question.type as "MCQ" | "GRID",
    stem: question.stem,
    explanation: question.explanation,
    gridAnswer: question.gridAnswer,
    choices:
      question.choices.length > 0
        ? question.choices.map((c) => ({ text: c.text, isCorrect: c.isCorrect }))
        : [
            { text: "", isCorrect: true },
            { text: "", isCorrect: false },
            { text: "", isCorrect: false },
            { text: "", isCorrect: false },
          ],
  };

  return (
    <div>
      <PageHeader eyebrow="Content" title="Edit question" description={question.skill} />
      <QuestionForm action={updateQuestion.bind(null, id)} defaults={defaults} submitLabel="Save changes" />
    </div>
  );
}
