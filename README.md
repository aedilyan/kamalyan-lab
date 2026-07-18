# Kamalyan SAT Lab

An SAT-Math practice platform — timed practice tests, instant server-side scoring,
per-question review with worked solutions, a data-driven student dashboard, an
adaptive study plan, and a full **admin panel** (question bank + test-set builder +
user management) built into the same app behind an `ADMIN` role.

> **Note on scores:** projected scores are a transparent linear approximation of the
> 200–800 Math scale for practice feedback only — **not** an official College Board
> prediction (their equating tables are not public).

## Stack

- **Next.js 16** (App Router, Turbopack, React 19, Server Actions)
- **Tailwind CSS v4** (CSS-based theme in `src/app/globals.css`)
- **Auth.js / NextAuth v5** — email + password (bcrypt) and optional Google OAuth,
  JWT sessions, role in the token
- **Prisma 6 + PostgreSQL (Neon)** — pooled `DATABASE_URL` at runtime, direct
  `DATABASE_URL_UNPOOLED` for schema sync

## Getting started

```bash
npm install
cp .env.example .env         # fill in Neon DATABASE_URL(_UNPOOLED) + AUTH_SECRET
npm run db:push              # create the Postgres schema (prisma db push)
npm run db:seed              # seed plans, users, questions, test sets
npm run dev                  # http://localhost:3000
```

### Seeded accounts

| Role    | Email                   | Password       |
| ------- | ----------------------- | -------------- |
| Admin   | `admin@kamalyan.dev`    | `admin12345`   |
| Student | `student@kamalyan.dev`  | `student12345` |

Admins get a **Switch to Admin** control in the sidebar; the admin area is also
guarded by `proxy.ts` (middleware) and a server-side `requireAdmin()` check.

## Environment variables (`.env`)

| Var                    | Purpose                                                        |
| ---------------------- | ------------------------------------------------------------- |
| `DATABASE_URL`         | Prisma connection string (`file:./dev.db` for local SQLite)   |
| `AUTH_SECRET`          | Session/JWT signing secret (`npx auth secret` to generate)    |
| `AUTH_GOOGLE_ID`       | Google OAuth client ID (optional — button hidden if empty)    |
| `AUTH_GOOGLE_SECRET`   | Google OAuth client secret                                     |
| `AUTH_URL`             | Base URL, e.g. `http://localhost:3000`                        |

### Enabling Google login

1. Create OAuth credentials at <https://console.cloud.google.com/apis/credentials>.
2. Add redirect URI `http://localhost:3000/api/auth/callback/google` (and your prod URL).
3. Set `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`. The "Continue with Google" button
   appears automatically once both are set.

## Theming & layout

- **Light / dark mode** — toggle in the sidebar footer (and the marketing header).
  Dark is the default signature aesthetic; the choice is saved to `localStorage`
  (`kslab-theme`) and applied by a blocking inline script before paint (no flash).
  Colors are semantic CSS tokens in `globals.css`, so components adapt automatically.
- **Collapsible sidebar** — collapse to an icon rail for more workspace via the
  chevron in the sidebar header; the state persists (`kslab-sidebar-collapsed`).

## Subscriptions

A `Plan` / `Subscription` model exists. Every account is auto-enrolled in the **Free**
plan with full access. A **Pro** plan is seeded but marked inactive ("Coming soon") —
**no payment processor is wired yet**, so the upgrade button is intentionally disabled.

## Project structure

```
src/
  app/
    (auth)/            login, signup (route group, own layout)
    (app)/             authenticated area (sidebar layout)
      dashboard/       student dashboard
      practice/        test list, attempt runner, review + server actions
      study-plan/  stats/  account/
      admin/           overview, questions, test-sets, users + server actions
    api/auth/…         NextAuth route handler
    api/register/      signup endpoint (hashes password, assigns Free plan)
  components/          UI primitives, sidebar, test runner, admin forms
  lib/                 prisma client, auth helpers, queries, constants
  auth.ts / auth.config.ts   NextAuth (node + edge-safe split)
  proxy.ts             route protection (Next 16 renamed middleware → proxy)
prisma/schema.prisma   data model
prisma/seed.ts         seed script
```

## Deployment (Vercel + Neon)

The app targets **Vercel** with a **Neon Postgres** database.

1. Add the **Neon** integration to the Vercel project (Storage tab) — it auto-injects
   `DATABASE_URL` and `DATABASE_URL_UNPOOLED` into the project's env.
2. Set `AUTH_SECRET` (generate with `npx auth secret`) in the Vercel project env.
   The host is auto-trusted via `trustHost`, so `AUTH_URL` is optional.
3. Push the schema + seed once against Neon (from your machine, with the Neon URLs in
   `.env`): `npm run db:push && npm run db:seed`.
4. Deploy. `prisma generate` runs automatically on install (`postinstall`).

To add Google login later, set `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` in Vercel and add
the redirect URI `https://<domain>/api/auth/callback/google`.

## Useful scripts

| Script              | What it does                                  |
| ------------------- | --------------------------------------------- |
| `npm run dev`       | Dev server                                    |
| `npm run build`     | Production build                              |
| `npm run typecheck` | `tsc --noEmit`                                |
| `npm run db:migrate`| Create/apply a migration                      |
| `npm run db:seed`   | Seed sample content + users                   |
| `npm run db:reset`  | Drop + recreate + reseed the dev database     |
| `npm run db:studio` | Open Prisma Studio                            |
