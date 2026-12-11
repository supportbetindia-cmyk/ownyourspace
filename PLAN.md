# Real Estate Platform — Build Plan

## Assumptions

Flag anything here that's wrong before we start coding.

- **Market: India.** Prices in ₹ with lakh/crore formatting, BHK instead of "bedrooms", carpet/built-up area in sq.ft. If this is for a different market, say so — it changes the schema fields and the filter UI, not the architecture.
- **Two roles only:** `user` and `admin`. Only admins create listings; regular users browse, save, and inquire. (If you later want agents/owners posting their own listings, that's a third role and a moderation queue — noted in Phase 10.)
- **Listings cover both sale and rent** (`listing_type` column).

---

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Database | Neon Postgres |
| ORM | Drizzle |
| Auth | Clerk (email + Google), phone stored in our own `users` table |
| Images | UploadThing |
| Maps | Mapbox GL JS |
| Validation | Zod |
| Forms | react-hook-form |
| Hosting | Vercel |

---

## Phase 1 — Foundation

**Goal:** empty app that boots, connects to the database, and deploys.

1. `npx create-next-app@latest` — TypeScript, Tailwind, App Router, `src/` directory, `@/*` alias.
2. `npx shadcn@latest init`, then add: `button card input select slider dialog dropdown-menu form label badge sheet skeleton toast table tabs checkbox`
3. Create the Neon project, grab the pooled connection string.
4. Install `drizzle-orm @neondatabase/serverless` + `drizzle-kit` (dev).
5. `.env.local` + `.env.example` (committed, with empty values):
   ```
   DATABASE_URL=
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
   CLERK_SECRET_KEY=
   UPLOADTHING_TOKEN=
   NEXT_PUBLIC_MAPBOX_TOKEN=
   ```
6. `drizzle.config.ts`, `src/db/index.ts` (client), `src/db/schema.ts` (empty for now).
7. Deploy the blank app to Vercel immediately. Deploying early means you never hit a "works locally, breaks in prod" wall at the end.

**Done when:** blank page live on a Vercel URL, `drizzle-kit push` runs without error.

---

## Phase 2 — Database schema

**Goal:** the full data model, migrated, with seed data.

### Tables

```
users
  id              text PK          -- Clerk user id
  email           text NOT NULL UNIQUE
  full_name       text
  phone           text             -- captured in onboarding, NOT via Clerk
  phone_verified  boolean DEFAULT false
  role            text DEFAULT 'user'   -- 'user' | 'admin'
  avatar_url      text
  created_at      timestamptz DEFAULT now()

cities
  id, name, state, slug UNIQUE, lat, lng, is_active

localities                          -- the "area-wise" search unit
  id, city_id FK, name, slug, lat, lng
  UNIQUE (city_id, slug)

properties
  id              serial PK
  slug            text UNIQUE       -- "3-bhk-apartment-andheri-west-a8f2"
  title, description
  listing_type    text              -- 'sale' | 'rent'
  property_type   text              -- 'apartment' | 'villa' | 'plot' | 'office' | 'shop'
  price           bigint            -- store paise/rupees as integer, never float
  price_per_sqft  integer
  maintenance     integer           -- rent only
  security_deposit bigint           -- rent only
  bedrooms        smallint          -- BHK
  bathrooms       smallint
  balconies       smallint
  carpet_area     integer           -- sq.ft
  built_up_area   integer
  floor_no        smallint
  total_floors    smallint
  furnishing      text              -- 'unfurnished' | 'semi' | 'full'
  facing          text
  age_years       smallint
  available_from  date
  city_id         FK
  locality_id     FK
  address         text
  lat, lng        double precision
  status          text              -- 'available' | 'sold' | 'rented'
  is_published    boolean DEFAULT false
  is_featured     boolean DEFAULT false
  views           integer DEFAULT 0
  created_by      FK users
  created_at, updated_at

property_images
  id, property_id FK, url, key, sort_order, is_primary

amenities
  id, name, slug, icon

property_amenities                  -- many-to-many
  property_id FK, amenity_id FK, PK(property_id, amenity_id)

saved_properties                    -- wishlist
  user_id FK, property_id FK, created_at, PK(user_id, property_id)

inquiries
  id, property_id FK, user_id FK NULL, name, phone, email,
  message, status ('new'|'contacted'|'closed'), created_at
```

### Indexes — this is what makes search fast

```sql
CREATE INDEX idx_prop_search ON properties
  (city_id, listing_type, is_published, price);
CREATE INDEX idx_prop_locality  ON properties (locality_id);
CREATE INDEX idx_prop_price     ON properties (price);
CREATE INDEX idx_prop_bedrooms  ON properties (bedrooms);
CREATE INDEX idx_prop_area      ON properties (carpet_area);
CREATE INDEX idx_prop_created   ON properties (created_at DESC);

-- typeahead on locality names, no external search engine needed
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_locality_trgm ON localities USING gin (name gin_trgm_ops);
CREATE INDEX idx_prop_title_trgm ON properties USING gin (title gin_trgm_ops);
```

### Seed script

`src/db/seed.ts` — 8–10 cities, ~15 localities each, ~25 amenities, and 60–80 fake
properties with realistic price/area distributions. **Do this now, not later.** Building
filters against an empty table means you can't see whether they work.

**Done when:** `drizzle-kit push` + `tsx src/db/seed.ts` gives you a populated database
you can query from Drizzle Studio.

---

## Phase 3 — Auth + phone capture

**Goal:** login works, every user has a phone number on file, admin routes are locked.

1. Install `@clerk/nextjs`, wrap the root layout in `<ClerkProvider>`.
2. Sign-in/sign-up pages at `/sign-in/[[...sign-in]]` and `/sign-up/[[...sign-up]]`.
   Enable **email + Google** in the Clerk dashboard. Leave phone OFF.
3. **Clerk webhook** → `/api/webhooks/clerk` (verify with `svix`):
   - `user.created` → insert row into `users` (id, email, full_name, avatar_url)
   - `user.updated` → update those fields
   - `user.deleted` → delete or soft-delete
   This keeps Postgres as the source of truth for everything auth doesn't own.
4. **Onboarding gate** — the phone capture:
   - `/onboarding` page: full name (prefilled) + phone input with a country-code
     selector, validated by Zod (`/^[6-9]\d{9}$/` for Indian mobiles).
   - Server action writes `phone` to `users`, then redirects to `/`.
   - `middleware.ts`: for any signed-in user, if `users.phone IS NULL` and the path
     isn't `/onboarding` or an API route → redirect to `/onboarding`.
   - Cache the "has phone" check in a cookie or Clerk `sessionClaims` so you're not
     hitting the DB on every single request.
5. **Admin gate:** set `role = 'admin'` manually in the DB for your own account.
   Middleware blocks `/admin/*` unless `role === 'admin'`, and *every* admin server
   action re-checks the role independently. Never trust the middleware alone — it's a
   UX redirect, not a security boundary.

**Done when:** a fresh Google sign-up lands on `/onboarding`, can't escape it without
entering a phone, and `/admin` returns 404 for that account.

---

## Phase 4 — Admin panel

**Goal:** you can create a real listing end to end.

Routes under `/admin`:

- `/admin` — dashboard: counts of properties, published vs draft, new inquiries, recent activity
- `/admin/properties` — table with search, status filter, pagination, publish/unpublish toggle, delete
- `/admin/properties/new` — the big form
- `/admin/properties/[id]/edit` — same form, prefilled
- `/admin/inquiries` — leads table with status dropdown and a CSV export button
- `/admin/locations` — CRUD for cities and localities

The property form is the heaviest single piece of UI in the project. Split it into
tabs so it isn't a wall of 30 inputs:

1. **Basics** — listing type, property type, title, description, price
2. **Details** — BHK, bathrooms, areas, floor, furnishing, facing, age
3. **Location** — city select → locality select (dependent), address, map pin drag to set lat/lng
4. **Amenities** — checkbox grid
5. **Photos** — UploadThing dropzone, drag-to-reorder, "set as primary"

Save as draft at any point; a separate **Publish** button flips `is_published`. Validate
with one shared Zod schema used by both the client form and the server action — define
it once in `src/lib/validations/property.ts`.

Auto-generate `slug` from title + locality + a short random suffix, and
`price_per_sqft` from `price / carpet_area` on save.

**Done when:** you create a listing with 5 photos in the admin panel and it renders on
the public site.

---

## Phase 5 — Public search (the core feature)

**Goal:** the thing the whole site exists for.

### URL design

Filters live in the URL query string so results are shareable, bookmarkable, and
back-button-friendly:

```
/properties?city=mumbai&locality=andheri-west&type=apartment
           &listing=sale&minPrice=5000000&maxPrice=8000000
           &bhk=3,4&minArea=1000&furnishing=semi
           &amenities=parking,gym&sort=price_asc&page=2
```

Parse and validate with a single Zod schema (`searchParamsSchema`) so a malformed URL
degrades gracefully instead of throwing.

### Query builder

`src/lib/queries/properties.ts` — one function that takes parsed filters and composes
Drizzle `and(...)` conditions, skipping any filter that wasn't provided. Returns
`{ results, totalCount, facetCounts }` in a single round trip using a window function
for the count.

Sort options: relevance (default), price asc/desc, newest, area desc.

### The filter UI

- **Desktop:** sticky left sidebar. **Mobile:** bottom sheet triggered by a "Filters" button.
- Price as a **dual-range slider** with ₹ lakh/crore labels, plus preset chips
  ("Under ₹50L", "₹50L–1Cr", "₹1–2Cr").
- BHK as multi-select pills (1, 2, 3, 4, 5+).
- Locality as a **multi-select typeahead** hitting `/api/localities?q=` (the `pg_trgm`
  index from Phase 2). This is the "area-wise" search.
- Active filters shown as removable chips above the results.
- **Debounce filter changes ~300ms** and update the URL with `router.replace`
  (`scroll: false`) so you're not firing a query per slider pixel.

### Results

Card grid → photo carousel, price, BHK · area · locality, top 3 amenities, save-heart.
Skeleton loaders while fetching. Empty state that suggests relaxing the narrowest filter.
Pagination — 24 per page, server-side.

### Home page

Hero with a big search bar (city select + "sale/rent" toggle + free-text), popular
cities grid, featured listings row, recently added row.

**Done when:** you can go from the home page to a filtered result set in two clicks, and
the URL you land on reproduces those exact results in a fresh incognito tab.

---

## Phase 6 — Property detail page

Route: `/properties/[slug]`

- Image gallery with lightbox and keyboard nav
- Price block with per-sq.ft breakdown
- Key facts grid (BHK, area, floor, furnishing, facing, age, available from)
- Full description
- Amenities with icons
- Mapbox map centered on the pin, plus nearby localities
- **Inquiry form** — sticky on desktop, fixed bottom bar on mobile. Prefilled with the
  logged-in user's name/phone/email (this is where the Phase 3 phone capture pays off:
  a logged-in user submits a lead in one tap). Writes to `inquiries`.
- "Similar properties" — same locality, price within ±20%, limit 6
- Increment `views` (fire-and-forget, don't block render)
- `generateMetadata` for OG tags + `RealEstateListing` JSON-LD

---

## Phase 7 — User account

- `/saved` — wishlist grid; the heart button on any card toggles `saved_properties`
  via a server action with optimistic UI
- `/account` — profile, editable phone
- `/account/inquiries` — properties the user has inquired about

---

## Phase 8 — Map search

- `/properties/map` — split view, list on the left, Mapbox on the right
- Price-label markers, clustered at low zoom
- Hovering a card highlights its marker
- **"Search this area"** — refetch using the map's current bounds:
  `WHERE lat BETWEEN ? AND ? AND lng BETWEEN ? AND ?`

A bounding-box query on a btree index is plenty here. Only reach for **PostGIS** if you
add true radius search ("within 5 km of this metro station") — Neon supports the
extension, so it's a one-line upgrade when you need it.

---

## Phase 9 — SEO & performance

Real estate is an organic-search business. This phase is not optional.

- **SEO landing routes:** `/[city]/[locality]` and `/[city]/[bhk]-bhk-flats` —
  statically generated with `generateStaticParams`, each with unique H1/meta/intro copy.
  These are what actually rank.
- `sitemap.ts` generating entries for every published property + every city/locality combo
- `robots.ts`
- JSON-LD on detail pages
- `next/image` everywhere with proper `sizes`; blur placeholders
- Cache city/locality/amenity lookups — they change almost never
- Target Lighthouse ≥ 90 on mobile

---

## Phase 10 — Launch & beyond

**Before launch:**
- Rate-limit the inquiry endpoint (Upstash Redis) — contact forms get scraped and spammed
- Rate-limit search API
- Verify every admin server action re-checks the role
- Confirm no secrets are in `NEXT_PUBLIC_*` vars
- Error boundary + `not-found.tsx`
- Point a custom domain at Vercel

**Natural next features, roughly in value order:**
1. Email/WhatsApp notification to admin on new inquiry (Resend)
2. Compare properties side by side
3. Saved searches with email alerts on new matches
4. EMI calculator on the detail page
5. Owner/agent role — self-service listing submission with an admin moderation queue
6. Analytics per listing (views, inquiries, conversion)

---

## Suggested build order

Phases are sequenced so you always have something demoable:

```
1 Foundation ──► 2 Schema+Seed ──► 4 Admin ──► 5 Search ──► 6 Detail
                                      │                        │
                                      └──► 3 Auth ─────────────┴──► 7 Account
                                                                     │
                                                    8 Map ──► 9 SEO ─┴──► 10 Launch
```

Auth (Phase 3) can slot in any time before Phase 7 — building admin CRUD behind a
temporary hardcoded check first lets you get real data into the system faster.

---

## Rough effort

| Phase | Est. |
|---|---|
| 1 Foundation | 0.5 day |
| 2 Schema + seed | 1 day |
| 3 Auth + onboarding | 1 day |
| 4 Admin panel | 2–3 days |
| 5 Search | 3–4 days |
| 6 Detail page | 1.5 days |
| 7 Account | 1 day |
| 8 Map | 1.5 days |
| 9 SEO + perf | 1.5 days |
| 10 Launch prep | 1 day |

**~14–17 days** of focused work for a solid v1.

---

## Monthly cost at low traffic

| Service | Free tier | When you start paying |
|---|---|---|
| Vercel | Hobby | Commercial use → $20/mo Pro |
| Neon | 0.5 GB | ~$19/mo past that |
| Clerk | 10,000 MAU | Unlikely soon |
| UploadThing | 2 GB | ~$10/mo — photos will hit this first |
| Mapbox | 50k loads/mo | Unlikely soon |

**₹0 to start.** Image storage is the first thing that will cost money.
