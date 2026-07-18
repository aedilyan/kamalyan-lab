import { getFullCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/page-header";
import { Icon } from "@/components/icons";

export default async function AccountPage() {
  const user = await getFullCurrentUser();
  const plans = await prisma.plan.findMany({ orderBy: { priceCents: "asc" } });
  const currentPlanName = user?.subscription?.plan.name ?? "FREE";

  return (
    <div>
      <PageHeader
        eyebrow="Account & Billing"
        title="Your subscription"
        description="Manage your Kamalyan SAT Lab plan. You're on the free plan with full practice access."
      />

      <div className="p-6 sm:p-8">
        {/* Profile */}
        <div className="card mb-8 flex items-center gap-4 p-6">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-primary/15 font-display text-xl font-bold text-primary">
            {(user?.name ?? user?.email ?? "?").slice(0, 1).toUpperCase()}
          </div>
          <div>
            <p className="font-display text-lg font-semibold">{user?.name ?? "Researcher"}</p>
            <p className="font-mono text-xs text-faint">{user?.email}</p>
          </div>
          <span className="ml-auto rounded-full border border-primary/40 px-3 py-1 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-primary">
            {currentPlanName} plan
          </span>
        </div>

        {/* Plans */}
        <div className="grid gap-5 md:grid-cols-2">
          {plans.map((plan) => {
            const isCurrent = plan.name === currentPlanName;
            const comingSoon = !plan.isActive;
            const features = plan.features.split("\n").filter(Boolean);
            return (
              <div
                key={plan.id}
                className={`card flex flex-col p-6 ${isCurrent ? "border-primary/50 glow-cyan" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold">{plan.label}</h3>
                  {isCurrent && (
                    <span className="rounded-full bg-primary/15 px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-primary">
                      Current
                    </span>
                  )}
                  {comingSoon && !isCurrent && (
                    <span className="rounded-full border border-border-strong px-2.5 py-1 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-faint">
                      Coming soon
                    </span>
                  )}
                </div>

                <p className="mt-3 font-display text-3xl font-bold">
                  {plan.priceCents === 0 ? "Free" : `$${(plan.priceCents / 100).toFixed(0)}`}
                  {plan.priceCents > 0 && (
                    <span className="text-sm font-normal text-faint">/{plan.interval}</span>
                  )}
                </p>

                <ul className="mt-5 flex flex-1 flex-col gap-2.5">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-muted">
                      <Icon.check width={16} className="mt-0.5 shrink-0 text-primary" />
                      {f}
                    </li>
                  ))}
                </ul>

                <button
                  disabled
                  className="btn btn-ghost mt-6 w-full"
                  title={comingSoon ? "Payments are not yet enabled" : "You're on this plan"}
                >
                  {isCurrent ? "Active plan" : comingSoon ? "Coming soon" : "Upgrade"}
                </button>
              </div>
            );
          })}
        </div>

        <p className="mt-6 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-faint">
          Payment processing is not yet enabled — every account currently has full free access.
        </p>
      </div>
    </div>
  );
}
