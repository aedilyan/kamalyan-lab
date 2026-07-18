import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { PageHeader } from "@/components/page-header";
import { setUserRole } from "../actions";
import { ROLES } from "@/lib/constants";

function fmtDate(d: Date) {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default async function AdminUsersPage() {
  const me = await requireAdmin();
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { attempts: true } } },
  });

  return (
    <div>
      <PageHeader eyebrow="Access" title="Users" description={`${users.length} registered accounts.`} />

      <div className="p-6 sm:p-8">
        <div className="card overflow-hidden">
          <div className="grid grid-cols-12 gap-3 border-b border-border bg-surface-2 px-5 py-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-faint">
            <span className="col-span-4">User</span>
            <span className="col-span-3">Joined</span>
            <span className="col-span-2">Attempts</span>
            <span className="col-span-3 text-right">Role</span>
          </div>

          {users.map((u) => {
            const isSelf = u.id === me.id;
            const nextRole = u.role === ROLES.ADMIN ? ROLES.STUDENT : ROLES.ADMIN;
            return (
              <div key={u.id} className="grid grid-cols-12 items-center gap-3 border-b border-border px-5 py-3.5 text-sm last:border-0">
                <div className="col-span-4 min-w-0">
                  <p className="truncate font-medium">{u.name ?? "—"}</p>
                  <p className="truncate font-mono text-[0.6rem] text-faint">{u.email}</p>
                </div>
                <span className="col-span-3 font-mono text-xs text-muted">{fmtDate(u.createdAt)}</span>
                <span className="col-span-2 text-muted">{u._count.attempts}</span>
                <div className="col-span-3 flex items-center justify-end gap-3">
                  <span
                    className={`rounded-full border px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.12em] ${
                      u.role === "ADMIN" ? "border-magenta/40 text-magenta" : "border-border-strong text-muted"
                    }`}
                  >
                    {u.role}
                  </span>
                  {isSelf ? (
                    <span className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-faint">You</span>
                  ) : (
                    <form action={setUserRole.bind(null, u.id, nextRole)}>
                      <button type="submit" className="text-xs text-primary hover:underline">
                        Make {nextRole === "ADMIN" ? "admin" : "student"}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
