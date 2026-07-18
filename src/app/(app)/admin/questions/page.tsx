import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/page-header";
import { Icon } from "@/components/icons";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { deleteQuestion } from "../actions";

const DIFF_TONE: Record<string, string> = {
  EASY: "text-green",
  MEDIUM: "text-amber",
  HARD: "text-red",
};

export default async function AdminQuestionsPage() {
  const questions = await prisma.question.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { inSets: true } } },
  });

  return (
    <div>
      <PageHeader
        eyebrow="Content"
        title="Question bank"
        description={`${questions.length} questions across all domains.`}
        actions={
          <Link href="/admin/questions/new" className="btn btn-primary">
            <Icon.plus width={16} /> New question
          </Link>
        }
      />

      <div className="p-6 sm:p-8">
        <div className="card overflow-hidden">
          <div className="grid grid-cols-12 gap-3 border-b border-border bg-surface-2 px-5 py-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-faint">
            <span className="col-span-5">Question</span>
            <span className="col-span-3">Domain</span>
            <span className="col-span-1">Diff</span>
            <span className="col-span-1">Type</span>
            <span className="col-span-2 text-right">Actions</span>
          </div>

          {questions.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted">No questions yet. Create your first one.</p>
          ) : (
            questions.map((q) => (
              <div key={q.id} className="grid grid-cols-12 items-center gap-3 border-b border-border px-5 py-3.5 text-sm last:border-0">
                <div className="col-span-5 min-w-0">
                  <p className="truncate font-medium">{q.stem}</p>
                  <p className="truncate font-mono text-[0.6rem] uppercase tracking-[0.1em] text-faint">
                    {q.skill} · in {q._count.inSets} set(s)
                  </p>
                </div>
                <span className="col-span-3 truncate text-muted">{q.domain}</span>
                <span className={`col-span-1 font-mono text-xs ${DIFF_TONE[q.difficulty] ?? "text-muted"}`}>
                  {q.difficulty.slice(0, 3)}
                </span>
                <span className="col-span-1 font-mono text-xs text-muted">{q.type}</span>
                <div className="col-span-2 flex items-center justify-end gap-3">
                  <Link href={`/admin/questions/${q.id}`} className="text-primary hover:underline">
                    Edit
                  </Link>
                  <ConfirmDelete
                    action={deleteQuestion.bind(null, q.id)}
                    compact
                    message="Delete this question? It will be removed from any test sets."
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
