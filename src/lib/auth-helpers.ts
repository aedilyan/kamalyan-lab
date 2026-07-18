import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ROLES } from "@/lib/constants";

/** Returns the session user (id/role/email/name/image) or null. */
export async function getCurrentUser() {
  const session = await auth();
  return session?.user ?? null;
}

/** Redirects to /login if not authenticated; returns the session user otherwise. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Redirects non-admins away; returns the session user if ADMIN. */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== ROLES.ADMIN) redirect("/dashboard");
  return user;
}

/** Loads the full DB user record (with subscription + plan) for the current session. */
export async function getFullCurrentUser() {
  const user = await getCurrentUser();
  if (!user?.id) return null;
  return prisma.user.findUnique({
    where: { id: user.id },
    include: { subscription: { include: { plan: true } } },
  });
}
