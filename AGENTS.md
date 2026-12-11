<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project conventions

See `PLAN.md` for the full phased build plan and the data model rationale.

## Database

- Neon Postgres + Drizzle. Schema lives in `src/db/schema.ts` — it is the single
  source of truth. Never write raw `CREATE TABLE`.
- `npm run db:push` applies the schema. `npm run db:setup` must run after it: the
  pg_trgm extension and its gin indexes can't be expressed in the Drizzle schema.
- `npm run db:seed` truncates everything and regenerates deterministic demo data.
- **This is commercial office leasing, not residential.** The client
  (OwnYourSpace) lets office space in Noida — rent only, offices only. No
  bedrooms/bathrooms/facing; use `workstations`, `cabins`, `meeting_rooms`,
  `fitout_status`, `possession_status` and the lease terms instead.
- **Money is `bigint` whole rupees.** Never float. Every listing is a rental, so
  `price` is the monthly rent.
- Areas are integers in sq.ft. A fitted desk needs ~70–110 sq.ft.
- Facilities like reception, pantry, parking and power backup are rows in
  `amenities`, not columns on `properties`.
- `localities` is a real table, not a text column — area-wise search and
  `/noida/sector-63` URLs depend on it.

## Auth (Phase 3 onward)

- Clerk owns credentials and sessions. The `users` table owns everything else.
- `users.phone` is captured by our own `/onboarding` step, **not** Clerk's
  SMS-verified phone field (that one is billed per message). `phone IS NULL`
  means onboarding is incomplete.
- Middleware role checks are a UX redirect, not a security boundary. Every admin
  server action must re-check the role independently.

## Conventions

- Validation schemas live in `src/lib/validations/` and are shared between the
  client form and the server action — define each one once.
- Search filter state lives in the URL query string, never in component state.
- `src/components/ui/` is vendored shadcn code. Don't hand-edit it; re-running
  `shadcn add` overwrites changes.
