import { AppShell } from "@/components/app-shell";
import { requireUser } from "@/lib/auth-helpers";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <AppShell role={user.role} userName={user.name} userEmail={user.email}>
      {children}
    </AppShell>
  );
}
