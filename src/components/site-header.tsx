import Link from "next/link";
import { Logo } from "@/components/logo";
import { getCurrentUser } from "@/lib/auth-helpers";
import { doSignOut } from "@/app/actions/auth-actions";
import { ROLES } from "@/lib/constants";
import { ThemeToggle } from "@/components/theme-toggle";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/practice", label: "Practice" },
  { href: "/study-plan", label: "Study Plan" },
  { href: "/stats", label: "Stats" },
];

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-6 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm text-muted transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle variant="icon" />
          {user ? (
            <>
              {user.role === ROLES.ADMIN && (
                <Link href="/admin" className="hidden text-sm text-magenta hover:text-magenta/80 sm:block">
                  Admin
                </Link>
              )}
              <Link href="/dashboard" className="btn btn-ghost hidden sm:inline-flex">
                Dashboard
              </Link>
              <form action={doSignOut}>
                <button type="submit" className="text-sm text-muted transition-colors hover:text-foreground">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-muted transition-colors hover:text-foreground">
                Sign In
              </Link>
              <Link href="/signup" className="btn btn-primary">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
