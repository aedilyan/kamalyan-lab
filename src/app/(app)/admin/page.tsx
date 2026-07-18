import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/page-header";
import { Icon } from "@/components/icons";

export default async function AdminOverviewPage() {
  const [questionCount, testSetCount, publishedCount, userCount, attemptCount, recentUsers] =
    await Promise.all([
      prisma.question.count(),
      prisma.testSet.count(),
      prisma.testSet.count({ where: { isPublished: true } }),
      prisma.user.count(),
      prisma.attempt.count({ where: { status: "COMPLETED" } }),
      prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    ]);

  const stats = [
    { label: "Questions", value: questionCount, href: "/admin/questions", icon: "question" as const },
    { label: "Test Sets", value: `${publishedCount}/${testSetCount}`, sub: "published", href: "/admin/test-sets", icon: "practice" as const },
    { label: "Users", value: userCount, href: "/admin/users", icon: "users" as const },
    { label: "Completed Attempts", value: attemptCount, href: "/admin", icon: "stats" as const },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Admin Console"
        title="Overview"
        description="Manage content, test sets, and users for Kamalyan SAT Lab."
        actions={
          <Link href="/admin/questions/new" className="btn btn-primary">
            <Icon.plus width={16} /> New question
          </Link>
        }
      />

      <div className="grid gap-5 p-6 sm:p-8 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const IconCmp = Icon[s.icon];
          return (
            <Link key={s.label} href={s.href} className="card p-5 transition-colors hover:border-primary/40">
              <div className="flex items-center justify-between">
                <p className="mono-label">{s.label}</p>
                <IconCmp className="text-faint" width={18} />
              </div>
              <p className="mt-3 font-display text-3xl font-bold">{s.value}</p>
              {s.sub && <p className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-faint">{s.sub}</p>}
            </Link>
          );
        })}
      </div>

      <div className="px-6 pb-10 sm:px-8">
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="mono-label">Recent Users</p>
            <Link href="/admin/users" className="text-xs text-primary hover:underline">
              Manage users
            </Link>
          </div>
          <ul className="divide-y divide-border">
            {recentUsers.map((u) => (
              <li key={u.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium">{u.name ?? "—"}</p>
                  <p className="font-mono text-[0.65rem] text-faint">{u.email}</p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.12em] ${
                    u.role === "ADMIN" ? "border-magenta/40 text-magenta" : "border-border-strong text-muted"
                  }`}
                >
                  {u.role}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
