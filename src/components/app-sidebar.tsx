"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { Icon } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";
import { doSignOut } from "@/app/actions/auth-actions";

type NavItem = { href: string; label: string; icon: keyof typeof Icon };

const MAIN: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/practice", label: "Practice", icon: "practice" },
  { href: "/study-plan", label: "Study Plan", icon: "plan" },
  { href: "/stats", label: "Stats", icon: "stats" },
  { href: "/account", label: "Account", icon: "account" },
];

const ADMIN: NavItem[] = [
  { href: "/admin", label: "Overview", icon: "admin" },
  { href: "/admin/questions", label: "Questions", icon: "question" },
  { href: "/admin/test-sets", label: "Test Sets", icon: "practice" },
  { href: "/admin/users", label: "Users", icon: "users" },
];

export function AppSidebar({
  role,
  userName,
  userEmail,
  collapsed,
  onToggle,
}: {
  role: string;
  userName?: string | null;
  userEmail?: string | null;
  collapsed: boolean;
  onToggle: () => void;
}) {
  const pathname = usePathname();
  const isAdminArea = pathname.startsWith("/admin");
  const items = isAdminArea ? ADMIN : MAIN;

  return (
    <aside
      className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-border bg-surface/50 transition-[width] duration-200 ${
        collapsed ? "w-[72px]" : "w-64"
      }`}
    >
      {/* Header: logo + collapse toggle */}
      <div className={`flex h-16 items-center border-b border-border ${collapsed ? "justify-center px-2" : "justify-between px-5"}`}>
        {collapsed ? (
          <Logo compact />
        ) : (
          <>
            <Logo />
            <button
              type="button"
              onClick={onToggle}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="grid h-8 w-8 place-items-center rounded-lg text-faint transition-colors hover:bg-surface-2 hover:text-foreground"
            >
              <Icon.chevronLeft width={18} />
            </button>
          </>
        )}
      </div>

      {collapsed && (
        <button
          type="button"
          onClick={onToggle}
          title="Expand sidebar"
          aria-label="Expand sidebar"
          className="mx-auto mt-3 grid h-9 w-9 place-items-center rounded-lg text-faint transition-colors hover:bg-surface-2 hover:text-foreground"
        >
          <Icon.panelLeft width={18} />
        </button>
      )}

      <div className={`py-4 ${collapsed ? "px-2" : "px-3"}`}>
        {!collapsed && <p className="mono-label px-3 pb-2">{isAdminArea ? "Admin Console" : "Navigation"}</p>}
        <nav className="flex flex-col gap-1">
          {items.map((item) => {
            const active =
              item.href === "/dashboard" || item.href === "/admin"
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(item.href + "/");
            const IconCmp = Icon[item.icon];
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 rounded-lg py-2.5 text-sm transition-colors ${
                  collapsed ? "justify-center px-0" : "px-3"
                } ${
                  active ? "bg-primary/10 text-primary" : "text-muted hover:bg-surface-2 hover:text-foreground"
                }`}
              >
                <IconCmp className={active ? "text-primary" : "text-faint"} />
                {!collapsed && item.label}
              </Link>
            );
          })}
        </nav>

        {role === "ADMIN" && !collapsed && (
          <Link
            href={isAdminArea ? "/dashboard" : "/admin"}
            className="mt-4 flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs text-muted transition-colors hover:border-magenta/50 hover:text-magenta"
          >
            {isAdminArea ? "← Back to student app" : "Switch to Admin →"}
          </Link>
        )}
        {role === "ADMIN" && collapsed && (
          <Link
            href={isAdminArea ? "/dashboard" : "/admin"}
            title={isAdminArea ? "Back to student app" : "Switch to Admin"}
            className="mt-3 flex justify-center rounded-lg py-2 text-magenta/80 transition-colors hover:bg-surface-2 hover:text-magenta"
          >
            <Icon.admin width={18} />
          </Link>
        )}
      </div>

      {/* Footer: theme toggle + user + sign out */}
      <div className={`mt-auto border-t border-border ${collapsed ? "px-2 py-3" : "p-3"}`}>
        {collapsed ? (
          <div className="flex flex-col items-center gap-2">
            <ThemeToggle variant="icon" />
            <div
              className="grid h-8 w-8 place-items-center rounded-full bg-primary/15 font-display text-sm font-bold text-primary"
              title={userEmail ?? undefined}
            >
              {(userName ?? userEmail ?? "?").slice(0, 1).toUpperCase()}
            </div>
            <form action={doSignOut}>
              <button
                type="submit"
                title="Sign out"
                aria-label="Sign out"
                className="grid h-9 w-9 place-items-center rounded-lg text-faint transition-colors hover:bg-surface-2 hover:text-foreground"
              >
                <Icon.logout width={16} />
              </button>
            </form>
          </div>
        ) : (
          <>
            <ThemeToggle />
            <div className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-primary/15 font-display text-sm font-bold text-primary">
                {(userName ?? userEmail ?? "?").slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{userName ?? "Researcher"}</p>
                <p className="truncate font-mono text-[0.65rem] text-faint">{userEmail}</p>
              </div>
            </div>
            <form action={doSignOut}>
              <button
                type="submit"
                className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
              >
                <Icon.logout width={16} className="text-faint" />
                Sign out
              </button>
            </form>
          </>
        )}
      </div>
    </aside>
  );
}
