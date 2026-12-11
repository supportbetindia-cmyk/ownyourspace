# realstate

A real estate listing platform — users browse, filter and save properties; admins
manage listings and leads.

See [PLAN.md](PLAN.md) for the full phased build plan.

**Status:** Phases 1–3 (foundation, schema + seed, and auth + onboarding) complete.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind v4 · shadcn/ui · Neon Postgres ·
Drizzle ORM · Zod

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in database and Clerk values
npm run db:push              # create tables
npm run db:setup             # pg_trgm extension + trigram indexes
npm run db:seed              # demo data
npm run dev
```

`DATABASE_URL` and all three Clerk values are required. UploadThing and Mapbox
remain placeholders until Phases 4 and 8.

## Clerk setup

1. Create or select a Clerk application and copy its publishable and secret keys
   into `.env.local` using `.env.example` as the template.
2. Enable email and Google sign-in in Clerk. Leave phone authentication disabled;
   the app captures an unverified contact number during `/onboarding` instead.
3. Subscribe a webhook endpoint at `https://YOUR_DOMAIN/api/webhooks/clerk` to
   `user.created`, `user.updated`, and `user.deleted`. Copy its signing secret to
   `CLERK_WEBHOOK_SIGNING_SECRET`.
4. Add the same environment variables to Vercel before deploying.
5. After creating your own account, promote it in Neon when admin access is needed:

   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
   ```

Webhook delivery is eventually consistent, so onboarding also creates or repairs
the local user row before it saves the phone number.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Dev server on :3000 |
| `npm run build` | Production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run db:push` | Apply `src/db/schema.ts` to the database |
| `npm run db:setup` | Install pg_trgm + gin/partial indexes (run after push) |
| `npm run db:seed` | **Truncates all tables** and reseeds demo data |
| `npm run db:studio` | Drizzle Studio — browse the data in a GUI |
| `npm run db:reset` | push + setup + seed in one go |

> `db:push` writes the schema directly, which is right for development. Before
> the first production deploy, switch to `db:generate` + `db:migrate` so schema
> changes are versioned migration files.

## Database

Schema: [`src/db/schema.ts`](src/db/schema.ts) — 9 tables.

```
users ─┬─ properties ─┬─ property_images
       │              ├─ property_amenities ── amenities
       │              ├─ saved_properties
       │              └─ inquiries
       └─ cities ── localities
```

Three things worth knowing before you touch it:

- **This is commercial office leasing, not residential.** The client
  (OwnYourSpace) lets office space in Noida. There are no bedrooms, bathrooms or
  facing direction — the equivalents are `workstations`, `cabins`,
  `fitout_status` and the lease terms (`lock_in_months`, `lease_duration_months`,
  `notice_period_months`, `brokerage`).
- **Money is `bigint` whole rupees**, never a float. Every listing is a rental,
  so `price` is the monthly rent and `security_deposit` is the lump sum.
- **`localities` is a real table**, not a text field on `properties`. Area-wise
  filtering and `/noida/sector-63` URLs both depend on that.

Reception, pantry, washrooms, parking, power backup and internet are rows in
`amenities`, not columns — they are yes/no facts that belong in the same
filterable set as everything else.

### Seed data

`npm run db:seed` truncates everything and regenerates **27 office listings** (22
published, 5 drafts) across Noida and Greater Noida, weighted towards Sector 63
where the client operates. Rent is derived from per-locality ₹/sq.ft rates and a
fit-out premium, so plug-and-play prices above bare shell and the budget filter
has a realistic spread.

The count is deliberately small: the client said "under 25 listings at launch",
and that is the constraint the UI has to be designed around. Pagination is not
needed at this size.

faker is seeded with a fixed value, so re-running gives byte-identical data.
That matters when you're debugging a filter and need the same result set twice.

Photos are `picsum.photos` placeholders — real images, but not of offices.
Phase 4 replaces them with UploadThing uploads.

## Notes

- `npm audit` reports 4 moderate advisories, all from one transitive esbuild
  dependency of `drizzle-kit`. It's a dev-only CLI that never ships to
  production, and `npm audit fix --force` "fixes" it by downgrading drizzle-kit
  to a 2023 release. Left as-is deliberately.
- `src/components/ui/` is vendored shadcn code — don't hand-edit it.
