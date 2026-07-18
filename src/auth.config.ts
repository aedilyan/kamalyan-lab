import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

// Edge-safe base config: no Prisma, no bcrypt. Shared by middleware and the
// full Node-side auth. Google is included only when credentials are configured.
const googleEnabled = !!process.env.AUTH_GOOGLE_ID && !!process.env.AUTH_GOOGLE_SECRET;

export const authConfig = {
  // Trust the deployment host (Vercel) so callback URLs resolve in production.
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  providers: googleEnabled ? [Google] : [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = (user as { role?: string }).role ?? "STUDENT";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? session.user.id;
        session.user.role = (token.role as string) ?? "STUDENT";
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
