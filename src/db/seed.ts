/**
 * Seed the database with realistic demo data for OwnYourSpace — commercial
 * office space to let in Noida.
 *
 *   npm run db:seed
 *
 * WARNING: this TRUNCATEs every application table first. Development only.
 *
 * Deterministic — faker is seeded, so re-running produces identical data. That
 * matters when you're debugging a filter and need the same result set twice.
 */
import { fakerEN_IN as faker } from "@faker-js/faker";
import { sql } from "drizzle-orm";

import { db } from "./index";
import { AMENITIES, CITIES } from "./seed-data";
import {
  amenities,
  cities,
  inquiries,
  localities,
  properties,
  propertyAmenities,
  propertyImages,
  users,
  type FitoutStatus,
  type Furnishing,
  type NewProperty,
  type PossessionStatus,
  type PropertyStatus,
} from "./schema";

faker.seed(20260923);

// The client said "under 25 listings live at launch". Seeding to that number
// rather than an arbitrary large one — it is the constraint the UI has to be
// designed around, so the dev data should show it honestly.
const PUBLISHED_TARGET = 9;
const DRAFT_COUNT = 3;
const INQUIRY_COUNT = 30;
const SEED_ADMIN_ID = "user_seed_admin";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

function roundTo(value: number, nearest: number): number {
  return Math.round(value / nearest) * nearest;
}

/** Scatter a point within roughly `km` of an origin, for believable map pins. */
function jitter(value: number, km: number): number {
  return value + faker.number.float({ min: -km, max: km }) / 111;
}

function indianMobile(): string {
  return `${faker.number.int({ min: 6, max: 9 })}${faker.string.numeric(9)}`;
}

/**
 * Placeholder images. picsum.photos is used because it never 404s and is
 * deterministic by seed — the pictures are not actually of offices. Phase 4
 * replaces these with real UploadThing uploads.
 */
function placeholderImage(propertyId: number, index: number): string {
  return `https://picsum.photos/seed/ownyourspace-${propertyId}-${index}/1200/800`;
}

/* -------------------------------------------------------------------------- */
/* Listing generation                                                         */
/* -------------------------------------------------------------------------- */

const FITOUT_LABEL: Record<FitoutStatus, string> = {
  bare_shell: "Bare Shell",
  warm_shell: "Warm Shell",
  fully_fitted: "Fully Fitted",
  plug_and_play: "Plug & Play",
};

/** A fitted desk needs ~70–110 sq.ft once circulation and meeting rooms count. */
function seatsFor(carpetArea: number): number {
  return Math.max(2, Math.round(carpetArea / faker.number.int({ min: 70, max: 110 })));
}

function buildDescription(opts: {
  seats: number | null;
  cabins: number | null;
  carpetArea: number;
  fitout: FitoutStatus;
  localityName: string;
  cityName: string;
  possession: PossessionStatus;
  lockIn: number;
}): string {
  const { seats, cabins, carpetArea, fitout, localityName, cityName, possession, lockIn } = opts;

  const opener = seats
    ? `${FITOUT_LABEL[fitout]} office of ${carpetArea} sq.ft in ${localityName}, ${cityName}, laid out for about ${seats} workstations.`
    : `${carpetArea} sq.ft ${FITOUT_LABEL[fitout].toLowerCase()} office floor in ${localityName}, ${cityName}, ready for your own fit-out.`;

  const middle =
    fitout === "plug_and_play"
      ? "Furniture, cabling and internet are already live — you can move a team in this week."
      : fitout === "fully_fitted"
        ? `Partitions and cabling are in place${cabins ? `, including ${cabins} private cabins` : ""}. Only furniture and branding left to do.`
        : fitout === "warm_shell"
          ? "Flooring, false ceiling, HVAC and washrooms are done; interiors are yours to plan."
          : "Handed over as a bare slab, so the layout is entirely up to you.";

  const timing =
    possession === "under_construction"
      ? "The floor is still under construction — viewings can be arranged on request."
      : "Available for immediate possession.";

  const terms = `Standard ${lockIn}-month lock-in. ${faker.helpers.arrayElement([
    "Metro connectivity and food options within walking distance.",
    "Easy access from the Noida–Greater Noida Expressway.",
    "Surrounded by IT parks and established corporate tenants.",
    "Ample visitor parking and a manned reception lobby.",
  ])}`;

  return [opener, middle, timing, terms].join(" ");
}

/* -------------------------------------------------------------------------- */
/* Seed                                                                       */
/* -------------------------------------------------------------------------- */

async function main() {
  console.log("Seeding database (OwnYourSpace — commercial office, Noida)...\n");

  /* --- wipe --------------------------------------------------------------- */
  // `users` is deliberately NOT truncated. Those rows are linked to real Clerk
  // accounts, and wiping them would orphan every signed-up tenant. Only the
  // seed's own placeholder admin is replaced.
  console.log("  Clearing existing data...");
  await db.execute(sql`
    TRUNCATE TABLE
      inquiries, saved_properties, property_amenities, property_images,
      properties, localities, cities, amenities
    RESTART IDENTITY CASCADE
  `);

  /* --- admin user --------------------------------------------------------- */
  await db
    .insert(users)
    .values({
      id: SEED_ADMIN_ID,
      email: "admin@ownyourspace.in",
      fullName: "OwnYourSpace Admin",
      phone: "9000000001",
      phoneVerified: true,
      role: "admin",
    })
    .onConflictDoNothing();
  console.log("  Seed admin ready (admin@ownyourspace.in)");

  /* --- cities + localities ------------------------------------------------ */
  const cityRows = await db
    .insert(cities)
    .values(
      CITIES.map((c) => ({
        name: c.name,
        state: c.state,
        slug: slugify(c.name),
        lat: c.lat,
        lng: c.lng,
        isActive: true,
      })),
    )
    .returning();

  const cityIdByName = new Map(cityRows.map((c) => [c.name, c.id]));

  const localityRows = await db
    .insert(localities)
    .values(
      CITIES.flatMap((c) =>
        c.localities.map((l) => ({
          cityId: cityIdByName.get(c.name)!,
          name: l.name,
          slug: slugify(l.name),
          lat: jitter(c.lat, 6),
          lng: jitter(c.lng, 6),
        })),
      ),
    )
    .returning();
  console.log(`  ${cityRows.length} cities, ${localityRows.length} localities`);

  /* --- amenities ---------------------------------------------------------- */
  const amenityRows = await db
    .insert(amenities)
    .values(
      AMENITIES.map((a) => ({
        name: a.name,
        slug: slugify(a.name),
        icon: a.icon,
        category: a.category,
      })),
    )
    .returning();
  console.log(`  ${amenityRows.length} amenities`);

  /* --- properties --------------------------------------------------------- */
  const localityIndex = CITIES.flatMap((city) =>
    city.localities.map((loc) => {
      const row = localityRows.find(
        (r) => r.cityId === cityIdByName.get(city.name) && r.slug === slugify(loc.name),
      )!;
      return { city, loc, row };
    }),
  );

  // Sector 63 is the client's own patch, so weight stock towards it.
  const weightedLocalities = localityIndex.flatMap((entry) =>
    Array(entry.loc.name === "Sector 63" ? 5 : entry.city.name === "Noida" ? 2 : 1).fill(entry),
  ) as typeof localityIndex;

  const total = PUBLISHED_TARGET + DRAFT_COUNT;
  const propertyValues: NewProperty[] = [];

  for (let i = 0; i < total; i++) {
    const { city, loc, row } = faker.helpers.arrayElement(weightedLocalities);
    const multiplier = loc.m ?? 1;

    const fitout = faker.helpers.weightedArrayElement([
      { value: "plug_and_play" as const, weight: 34 },
      { value: "fully_fitted" as const, weight: 30 },
      { value: "warm_shell" as const, weight: 22 },
      { value: "bare_shell" as const, weight: 14 },
    ]);
    const isFitted = fitout === "plug_and_play" || fitout === "fully_fitted";

    const carpetArea = roundTo(faker.number.int({ min: 400, max: 9000 }), 50);
    const builtUpArea = roundTo(carpetArea * faker.number.float({ min: 1.2, max: 1.45 }), 10);

    // Only fitted space has a meaningful seat count — a bare shell has none yet.
    const workstations = isFitted ? seatsFor(carpetArea) : null;
    const cabins = workstations ? Math.max(0, Math.round(workstations / 14)) : null;
    const meetingRooms = workstations
      ? Math.max(1, Math.round(workstations / 25))
      : null;

    // Rent = area x locality rate x fit-out premium x per-listing noise.
    const fitoutPremium = { bare_shell: 0.78, warm_shell: 0.9, fully_fitted: 1.05, plug_and_play: 1.25 }[
      fitout
    ];
    const rent = roundTo(
      city.rentPsf * multiplier * fitoutPremium * carpetArea * faker.number.float({ min: 0.9, max: 1.12 }),
      1000,
    );

    const possession: PossessionStatus = faker.datatype.boolean({ probability: 0.82 })
      ? "ready_to_move"
      : "under_construction";

    const lockInMonths = faker.helpers.arrayElement([11, 12, 24, 36]);

    const furnishing: Furnishing = isFitted
      ? fitout === "plug_and_play"
        ? "fully_furnished"
        : "semi_furnished"
      : "unfurnished";

    const title = workstations
      ? `${workstations}-Seat ${FITOUT_LABEL[fitout]} Office for Rent in ${loc.name}, ${city.name}`
      : `${carpetArea.toLocaleString("en-IN")} sq.ft ${FITOUT_LABEL[fitout]} Office for Rent in ${loc.name}, ${city.name}`;

    const createdAt = faker.date.recent({ days: 120 });

    const status: PropertyStatus = faker.helpers.weightedArrayElement([
      { value: "available" as const, weight: 84 },
      { value: "under_offer" as const, weight: 10 },
      { value: "rented" as const, weight: 6 },
    ]);

    propertyValues.push({
      slug: `${slugify(title)}-${(i + 1).toString().padStart(3, "0")}`,
      title,
      description: buildDescription({
        seats: workstations,
        cabins,
        carpetArea,
        fitout,
        localityName: loc.name,
        cityName: city.name,
        possession,
        lockIn: lockInMonths,
      }),
      listingType: "rent",
      propertyType: "office",
      price: rent,
      pricePerSqft: Math.round(rent / carpetArea),
      // CAM (common area maintenance), quoted per sq.ft per month.
      maintenance: roundTo(carpetArea * faker.number.int({ min: 8, max: 15 }), 100),
      // Commercial deposits run far higher than residential.
      securityDeposit: roundTo(rent * faker.number.int({ min: 3, max: 6 }), 1000),
      isNegotiable: faker.datatype.boolean({ probability: 0.55 }),
      workstations,
      cabins,
      meetingRooms,
      carpetArea,
      builtUpArea,
      plotArea: null,
      floorNo: faker.number.int({ min: 0, max: 14 }),
      totalFloors: faker.number.int({ min: 4, max: 18 }),
      furnishing,
      fitoutStatus: fitout,
      possessionStatus: possession,
      lockInMonths,
      leaseDurationMonths: faker.helpers.arrayElement([36, 36, 60, 108]),
      noticePeriodMonths: faker.helpers.arrayElement([2, 3, 3, 6]),
      brokerage: faker.helpers.arrayElement([
        "1 month rent",
        "2 months rent",
        "No brokerage",
        "As per agreement",
      ]),
      ageYears: faker.number.int({ min: 0, max: 15 }),
      availableFrom: faker.date.soon({ days: 75 }).toISOString().slice(0, 10),
      cityId: row.cityId,
      localityId: row.id,
      address: `${faker.helpers.arrayElement(["Tower", "Block", "Plot"])} ${faker.string.alpha({ length: 1, casing: "upper" })}-${faker.number.int({ min: 1, max: 90 })}, ${loc.name}`,
      lat: jitter(row.lat!, 1.5),
      lng: jitter(row.lng!, 1.5),
      status,
      // First PUBLISHED_TARGET are live; the rest stay as drafts so the publish
      // toggle in the admin panel has something to act on.
      isPublished: i < PUBLISHED_TARGET,
      isFeatured: i < PUBLISHED_TARGET && faker.datatype.boolean({ probability: 0.25 }),
      views: faker.number.int({ min: 0, max: 900 }),
      createdBy: SEED_ADMIN_ID,
      createdAt,
      updatedAt: createdAt,
    });
  }

  const propertyRows = [];
  for (const batch of chunk(propertyValues, 20)) {
    propertyRows.push(...(await db.insert(properties).values(batch).returning()));
  }
  console.log(
    `  ${propertyRows.length} offices (${PUBLISHED_TARGET} published, ${DRAFT_COUNT} drafts)`,
  );

  /* --- images ------------------------------------------------------------- */
  const imageValues = propertyRows.flatMap((p) =>
    Array.from({ length: faker.number.int({ min: 5, max: 10 }) }, (_, idx) => ({
      propertyId: p.id,
      url: placeholderImage(p.id, idx),
      key: null,
      alt: `${p.title} — photo ${idx + 1}`,
      sortOrder: idx,
      isPrimary: idx === 0,
    })),
  );

  for (const batch of chunk(imageValues, 100)) {
    await db.insert(propertyImages).values(batch);
  }
  console.log(`  ${imageValues.length} property images`);

  /* --- amenity links ------------------------------------------------------ */
  // A bare shell genuinely has almost nothing; plug-and-play has nearly all of
  // it. Tying the count to fit-out keeps the amenity filter meaningful.
  const amenityLinks = propertyRows.flatMap((p) => {
    const count =
      p.fitoutStatus === "plug_and_play"
        ? faker.number.int({ min: 16, max: 26 })
        : p.fitoutStatus === "fully_fitted"
          ? faker.number.int({ min: 11, max: 18 })
          : p.fitoutStatus === "warm_shell"
            ? faker.number.int({ min: 6, max: 11 })
            : faker.number.int({ min: 2, max: 6 });
    return faker.helpers
      .arrayElements(amenityRows, count)
      .map((a) => ({ propertyId: p.id, amenityId: a.id }));
  });

  for (const batch of chunk(amenityLinks, 200)) {
    await db.insert(propertyAmenities).values(batch);
  }
  console.log(`  ${amenityLinks.length} property-amenity links`);

  /* --- inquiries ---------------------------------------------------------- */
  const published = propertyRows.filter((p) => p.isPublished);
  const inquiryValues = Array.from({ length: INQUIRY_COUNT }, () => {
    const property = faker.helpers.arrayElement(published);
    const name = faker.person.fullName();
    return {
      propertyId: property.id,
      userId: null,
      name,
      phone: indianMobile(),
      email: faker.internet.email({ firstName: name.split(" ")[0] }).toLowerCase(),
      message: faker.helpers.arrayElement([
        "We need around 30 seats from next month. Is this still available?",
        "Can we schedule a site visit this week?",
        "What is the lock-in and notice period on this one?",
        "Is the quoted rent inclusive of CAM charges?",
        "Looking for plug-and-play in Sector 63. Please call back.",
        "Do you have anything larger in the same building?",
      ]),
      status: faker.helpers.weightedArrayElement([
        { value: "new" as const, weight: 45 },
        { value: "contacted" as const, weight: 25 },
        { value: "visit_scheduled" as const, weight: 15 },
        { value: "closed" as const, weight: 12 },
        { value: "spam" as const, weight: 3 },
      ]),
      createdAt: faker.date.recent({ days: 30 }),
    };
  });

  for (const batch of chunk(inquiryValues, 50)) {
    await db.insert(inquiries).values(batch);
  }
  console.log(`  ${inquiryValues.length} inquiries`);

  console.log("\nSeed complete.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\nSeed failed:", error);
    process.exit(1);
  });
