import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/page-header";
import { Icon } from "@/components/icons";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import {
  updateTestSet,
  togglePublish,
  deleteTestSet,
  addQuestionToSet,
  removeQuestionFromSet,
} from "../../actions";

export default async function EditTestSetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const set = await prisma.testSet.findUnique({
    where: { id },
    include: {
      questions: {
        orderBy: { order: "asc" },
        include: { question: true },
      },
    },
  });
  if (!set) notFound();

  const inSetIds = new Set(set.questions.map((q) => q.questionId));
  const available = await prisma.question.findMany({ orderBy: { createdAt: "desc" } });
  const notInSet = available.filter((q) => !inSetIds.has(q.id));

  return (
    <div>
      <PageHeader
        eyebrow="Test Set"
        title={set.title}
        description={`${set.questions.length} questions · ${set.isPublished ? "Published" : "Draft"}`}
        actions={
          <div className="flex items-center gap-3">
            <form action={togglePublish.bind(null, id, !set.isPublished)}>
              <button type="submit" className={`btn ${set.isPublished ? "btn-ghost" : "btn-primary"}`}>
                {set.isPublished ? "Unpublish" : "Publish"}
              </button>
            </form>
            <ConfirmDelete action={deleteTestSet.bind(null, id)} label="Delete" message="Delete this test set? Attempts will be removed." />
          </div>
        }
      />

      <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-2">
        {/* Metadata */}
        <form action={updateTestSet.bind(null, id)} className="card h-fit p-6">
          <p className="mono-label mb-4">Details</p>
          <div className="flex flex-col gap-4">
            <div>
              <label className="mono-label">Title</label>
              <input
                name="title"
                defaultValue={set.title}
                required
                className="mt-1.5 w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mono-label">Description</label>
              <textarea
                name="description"
                defaultValue={set.description}
                rows={2}
                className="mt-1.5 w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mono-label">Difficulty</label>
                <select
                  name="difficulty"
                  defaultValue={set.difficulty}
                  className="mt-1.5 w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-primary"
                >
                  {["EASY", "MEDIUM", "HARD", "MIXED"].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mono-label">Duration (min)</label>
                <input
                  name="durationMin"
                  type="number"
                  defaultValue={Math.round(set.durationSec / 60)}
                  min={1}
                  max={240}
                  className="mt-1.5 w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">
              Save details
            </button>
          </div>
        </form>

        {/* Questions in set */}
        <div className="card h-fit p-6">
          <p className="mono-label mb-4">Questions in this set ({set.questions.length})</p>
          {set.questions.length === 0 ? (
            <p className="text-sm text-muted">No questions yet — add some from the bank below.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {set.questions.map((link, i) => (
                <li key={link.id} className="flex items-center gap-3 rounded-lg border border-border bg-surface-2 px-3 py-2.5">
                  <span className="font-mono text-xs text-faint">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-sm">{link.question.stem}</span>
                  <form action={removeQuestionFromSet.bind(null, id, link.questionId)}>
                    <button type="submit" className="text-faint hover:text-red" title="Remove">
                      <Icon.x width={16} />
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Add from bank */}
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <p className="mono-label">Add from question bank ({notInSet.length} available)</p>
            <Link href="/admin/questions/new" className="text-xs text-primary hover:underline">
              + Create new question
            </Link>
          </div>
          {notInSet.length === 0 ? (
            <p className="text-sm text-muted">All questions are already in this set.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {notInSet.map((q) => (
                <li key={q.id} className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5">
                  <span className="min-w-0 flex-1 truncate text-sm">{q.stem}</span>
                  <span className="hidden font-mono text-[0.6rem] uppercase tracking-[0.1em] text-faint sm:block">
                    {q.domain}
                  </span>
                  <form action={addQuestionToSet.bind(null, id, q.id)}>
                    <button type="submit" className="btn btn-ghost py-1.5">
                      <Icon.plus width={14} /> Add
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
