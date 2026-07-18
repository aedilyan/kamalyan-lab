import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/page-header";
import { createTestSet } from "../actions";

export default async function AdminTestSetsPage() {
  const sets = await prisma.testSet.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { questions: true, attempts: true } } },
  });

  return (
    <div>
      <PageHeader eyebrow="Content" title="Test sets" description="Group questions into timed practice modules." />

      <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-3">
        {/* Create form */}
        <form action={createTestSet} className="card h-fit p-6 lg:col-span-1">
          <p className="mono-label">New test set</p>
          <div className="mt-4 flex flex-col gap-4">
            <div>
              <label className="mono-label">Title</label>
              <input
                name="title"
                required
                placeholder="Advanced Math — Module 2"
                className="mt-1.5 w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mono-label">Description</label>
              <textarea
                name="description"
                rows={2}
                className="mt-1.5 w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mono-label">Difficulty</label>
                <select
                  name="difficulty"
                  defaultValue="MIXED"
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
                  defaultValue={26}
                  min={1}
                  max={240}
                  className="mt-1.5 w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">
              Create &amp; add questions
            </button>
          </div>
        </form>

        {/* List */}
        <div className="flex flex-col gap-4 lg:col-span-2">
          {sets.length === 0 && <p className="text-sm text-muted">No test sets yet.</p>}
          {sets.map((ts) => (
            <Link key={ts.id} href={`/admin/test-sets/${ts.id}`} className="card p-5 transition-colors hover:border-primary/40">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold">{ts.title}</h3>
                  <p className="mt-1 font-mono text-[0.6rem] uppercase tracking-[0.1em] text-faint">
                    {ts._count.questions} questions · {ts._count.attempts} attempts · {Math.round(ts.durationSec / 60)} min
                  </p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.12em] ${
                    ts.isPublished ? "border-green/40 text-green" : "border-border-strong text-faint"
                  }`}
                >
                  {ts.isPublished ? "Published" : "Draft"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
