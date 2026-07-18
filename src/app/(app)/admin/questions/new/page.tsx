import { PageHeader } from "@/components/page-header";
import { QuestionForm } from "@/components/admin/question-form";
import { createQuestion } from "../../actions";

export default function NewQuestionPage() {
  return (
    <div>
      <PageHeader eyebrow="Content" title="New question" description="Add a question to the bank." />
      <QuestionForm action={createQuestion} submitLabel="Create question" />
    </div>
  );
}
