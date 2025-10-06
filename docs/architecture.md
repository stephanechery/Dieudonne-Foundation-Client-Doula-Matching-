# Architecture Overview

## Stack Choice
We selected **Option A: Next.js 14 with TypeScript, Prisma, SQLite (dev) / PostgreSQL (prod), NextAuth, Tailwind, and Zod** for rapid prototyping with production parity. The stack provides serverless-ready route handlers, strong typing, and built-in internationalization hooks. Prisma gives a database-agnostic ORM with migrations usable across SQLite locally and PostgreSQL in production.

## Request Flow
1. **Public Intake:** Client completes multi-step form (`/intake`). Form data is validated via Zod on the client and server. Submission hits `POST /api/intake`, which rate-limits by IP, persists the client, and triggers the matching engine to create proposed `Match` records.
2. **Matching Engine:** Uses a weighted scoring algorithm (Haversine distance, language match, experience, capacity). Weights are configurable via admin settings stored in `SystemSetting`.
3. **Doula Portal:** Authenticated via email magic link (NextAuth email provider). `dashboard`, `unmatched`, `matches`, and `clients/:id` routes fetch from Prisma on the server with RBAC enforced before rendering.
4. **Claim Flow:** Doula claims a client through `POST /api/claim`. Transaction updates `Match` status, increments caseload, and writes a `Claim` audit record.
5. **Admin:** Admin-only routes leverage the same session guard to update matching weights (`POST /api/match/recompute`) and regenerate proposed matches.

## Auth and RBAC
- NextAuth with Prisma adapter stores sessions in the database.
- Roles live on `User.role` (`client`, `doula`, `admin`).
- Server components and API handlers fetch the session via `getServerSession` and gate responses accordingly.
- Email magic links avoid password storage while maintaining PII security.

## Data Storage
- SQLite locally (`prisma/schema.prisma`).
- Postgres-compatible migrations for production deployment.
- Sensitive notes stay on `Client` and are redacted from list views.
- `SystemSetting` for runtime configuration.

## Matching Engine
- Encapsulated in `lib/matcher.ts` with deterministic scoring and JSON-configurable weights.
- Supports fairness via tie-breaking on doula IDs and capacity constraints.

## Notifications (Scaffolded)
- Email provider stub via NextAuth email provider; future notifications can reuse Nodemailer transport.

## Deployment Path
- Local: `npm install`, `npx prisma migrate dev`, `npm run dev`.
- Production: Vercel or Render with PostgreSQL connection string. Environment variables in `.env`. Prisma migrations run during deploy (`prisma migrate deploy`).

## Separation of Concerns
- `app/` for UI routes and APIs, `lib/` for shared logic (auth, matcher, validation, rate limiting), `prisma/` for data models, `components/` for UI building blocks, `scripts/` for seeds.

## Security Posture
- Rate limiting on intake.
- Role-based route protection.
- Audit logging via `Claim` table.
- `.env` managed secrets and secure headers (next-secure-headers ready for future use).
- ADA-aware UI with labeled inputs, keyboard-accessible controls, and bilingual copy.
