import { requireAdmin } from "@/lib/auth-helpers";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Defense in depth: proxy.ts already blocks non-admins, but re-check here.
  await requireAdmin();
  return <>{children}</>;
}
