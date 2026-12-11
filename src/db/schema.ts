import { relations } from "drizzle-orm";
import {
  bigint,
  boolean,
  date,
  doublePrecision,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

/* -------------------------------------------------------------------------- */
/* Enums                                                                      */
/* -------------------------------------------------------------------------- */

export const userRoleEnum = pgEnum("user_role", ["user", "admin"]);

export const listingTypeEnum = pgEnum("listing_type", ["sale", "rent"]);

export const propertyTypeEnum = pgEnum("property_type", [
  "apartment",
  "villa",
  "independent_house",
  "builder_floor",
  "plot",
  "office",
  "shop",
  "warehouse",
]);

export const furnishingEnum = pgEnum("furnishing", [
  "unfurnished",
  "semi_furnished",
  "fully_furnished",
]);

/** How much interior work is done — the first thing an office tenant asks. */
export const fitoutStatusEnum = pgEnum("fitout_status", [
  "bare_shell", // empty slab, tenant builds everything
  "warm_shell", // floors, ceiling, HVAC, washrooms done
  "fully_fitted", // partitions, cabins, cabling in place
  "plug_and_play", // furnished, powered, internet live — walk in today
]);

export const possessionStatusEnum = pgEnum("possession_status", [
  "ready_to_move",
  "under_construction",
]);

export const propertyStatusEnum = pgEnum("property_status", [
  "available",
  "under_offer",
  "sold",
  "rented",
]);

export const verificationStatusEnum = pgEnum("verification_status", [
  "pending",
  "verified",
  "rejected",
  "failed",
]);

export const inquiryStatusEnum = pgEnum("inquiry_status", [
  "new",
  "contacted",
  "visit_scheduled",
  "closed",
  "spam",
]);

/* -------------------------------------------------------------------------- */
/* users                                                                      */
/*                                                                            */
/* `id` is the Clerk user id. Clerk owns credentials and sessions; this table  */
/* owns everything else — crucially `phone`, which we capture in our own       */
/* onboarding step rather than paying for Clerk's SMS-verified phone field.    */
/* -------------------------------------------------------------------------- */

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull().unique(),
    fullName: text("full_name"),

    // Captured at /onboarding. NULL means onboarding is incomplete and
    // middleware will redirect the user there.
    phone: varchar("phone", { length: 15 }),
    phoneCountryCode: varchar("phone_country_code", { length: 5 }).default("+91").notNull(),
    phoneVerified: boolean("phone_verified").default(false).notNull(),

    role: userRoleEnum("role").default("user").notNull(),
    avatarUrl: text("avatar_url"),

    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("idx_users_role").on(t.role), index("idx_users_phone").on(t.phone)],
);

/* -------------------------------------------------------------------------- */
/* cities / localities                                                        */
/*                                                                            */
/* localities are a real table, not a free-text column on properties. That is  */
/* what makes area-wise filtering and /mumbai/andheri-west URLs possible.      */
/* -------------------------------------------------------------------------- */

export const cities = pgTable(
  "cities",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    state: text("state").notNull(),
    slug: text("slug").notNull().unique(),
    lat: doublePrecision("lat"),
    lng: doublePrecision("lng"),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("idx_cities_active").on(t.isActive)],
);

export const localities = pgTable(
  "localities",
  {
    id: serial("id").primaryKey(),
    cityId: integer("city_id")
      .notNull()
      .references(() => cities.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    lat: doublePrecision("lat"),
    lng: doublePrecision("lng"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("uq_localities_city_slug").on(t.cityId, t.slug),
    index("idx_localities_city").on(t.cityId),
  ],
);

/* -------------------------------------------------------------------------- */
/* properties                                                                 */
/* -------------------------------------------------------------------------- */

export const properties = pgTable(
  "properties",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),

    title: text("title").notNull(),
    description: text("description"),

    listingType: listingTypeEnum("listing_type").notNull(),
    propertyType: propertyTypeEnum("property_type").notNull(),

    // Money is stored as whole rupees in a bigint. Never use float for money —
    // 0.1 + 0.2 !== 0.3 and you will lose rupees on every aggregate.
    price: bigint("price", { mode: "number" }).notNull(),
    pricePerSqft: integer("price_per_sqft"),
    maintenance: integer("maintenance"), // monthly, rent listings
    securityDeposit: bigint("security_deposit", { mode: "number" }), // rent listings
    isNegotiable: boolean("is_negotiable").default(false).notNull(),

    // Commercial office capacity. Seats are the unit the client actually sells
    // on — a 40-seat office is a more meaningful search than "2400 sq.ft".
    workstations: smallint("workstations"),
    cabins: smallint("cabins"),
    meetingRooms: smallint("meeting_rooms"),

    carpetArea: integer("carpet_area"), // sq.ft
    builtUpArea: integer("built_up_area"), // sq.ft
    plotArea: integer("plot_area"), // sq.ft, for plots

    floorNo: smallint("floor_no"),
    totalFloors: smallint("total_floors"),

    furnishing: furnishingEnum("furnishing"),
    fitoutStatus: fitoutStatusEnum("fitout_status"),
    possessionStatus: possessionStatusEnum("possession_status")
      .default("ready_to_move")
      .notNull(),

    // Lease commercials. Months, not dates — that is how offices are quoted.
    lockInMonths: smallint("lock_in_months"),
    leaseDurationMonths: smallint("lease_duration_months"),
    noticePeriodMonths: smallint("notice_period_months"),
    brokerage: text("brokerage"), // free text: "1 month rent", "2%", "No brokerage"

    ageYears: smallint("age_years"),
    availableFrom: date("available_from"),

    cityId: integer("city_id")
      .notNull()
      .references(() => cities.id, { onDelete: "restrict" }),
    localityId: integer("locality_id")
      .notNull()
      .references(() => localities.id, { onDelete: "restrict" }),
    address: text("address"),
    lat: doublePrecision("lat"),
    lng: doublePrecision("lng"),

    status: propertyStatusEnum("status").default("available").notNull(),
    isPublished: boolean("is_published").default(false).notNull(),
    isFeatured: boolean("is_featured").default(false).notNull(),
    views: integer("views").default(0).notNull(),

    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),

    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    // Composite index matching the shape of the default search query:
    // "published sale listings in city X, ordered/filtered by price".
    index("idx_properties_search").on(t.cityId, t.listingType, t.isPublished, t.price),
    index("idx_properties_locality").on(t.localityId),
    index("idx_properties_price").on(t.price),
    index("idx_properties_workstations").on(t.workstations),
    index("idx_properties_carpet_area").on(t.carpetArea),
    index("idx_properties_possession").on(t.possessionStatus),
    index("idx_properties_type").on(t.propertyType),
    index("idx_properties_created").on(t.createdAt.desc()),
    index("idx_properties_featured").on(t.isFeatured),
    // Bounding-box map search (Phase 8).
    index("idx_properties_geo").on(t.lat, t.lng),
  ],
);

/* -------------------------------------------------------------------------- */
/* property_images                                                            */
/* -------------------------------------------------------------------------- */

export const mediaTypeEnum = pgEnum("media_type", ["image", "video"]);

export const propertyImages = pgTable(
  "property_images",
  {
    id: serial("id").primaryKey(),
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    // Cloudinary public_id (or legacy UploadThing key) — needed to delete the
    // blob when the row goes away.
    key: text("key"),
    mediaType: mediaTypeEnum("media_type").default("image").notNull(),
    alt: text("alt"),
    sortOrder: smallint("sort_order").default(0).notNull(),
    isPrimary: boolean("is_primary").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("idx_property_images_property").on(t.propertyId, t.sortOrder)],
);

/* -------------------------------------------------------------------------- */
/* amenities (many-to-many)                                                   */
/* -------------------------------------------------------------------------- */

export const amenities = pgTable("amenities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  icon: text("icon"), // lucide-react icon name
  category: text("category"), // "building" | "unit" | "security" | "nearby"
});

export const propertyAmenities = pgTable(
  "property_amenities",
  {
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    amenityId: integer("amenity_id")
      .notNull()
      .references(() => amenities.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.propertyId, t.amenityId] }),
    index("idx_property_amenities_amenity").on(t.amenityId),
  ],
);

/* -------------------------------------------------------------------------- */
/* saved_properties (wishlist)                                                */
/* -------------------------------------------------------------------------- */

export const savedProperties = pgTable(
  "saved_properties",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.propertyId] }),
    index("idx_saved_properties_user").on(t.userId, t.createdAt.desc()),
  ],
);

/* -------------------------------------------------------------------------- */
/* inquiries (leads)                                                          */
/*                                                                            */
/* Name/phone/email are denormalised onto the row on purpose: a lead must stay */
/* readable even if the user later deletes their account.                     */
/* -------------------------------------------------------------------------- */

export const inquiries = pgTable(
  "inquiries",
  {
    id: serial("id").primaryKey(),
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),

    name: text("name").notNull(),
    phone: varchar("phone", { length: 15 }).notNull(),
    email: text("email"),
    message: text("message"),

    status: inquiryStatusEnum("status").default("new").notNull(),
    adminNotes: text("admin_notes"),

    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("idx_inquiries_property").on(t.propertyId),
    index("idx_inquiries_status").on(t.status, t.createdAt.desc()),
    index("idx_inquiries_created").on(t.createdAt.desc()),
  ],
);

/* -------------------------------------------------------------------------- */
/* phone_verifications — Truecaller one-tap                                   */
/*                                                                            */
/* A visitor taps "Verify with Truecaller", we mint a nonce, and Truecaller   */
/* posts an access token back to our callback. The phone number is written    */
/* here only after our server fetches the profile from Truecaller directly —  */
/* it never comes from the browser.                                           */
/* -------------------------------------------------------------------------- */

export const phoneVerifications = pgTable(
  "phone_verifications",
  {
    id: serial("id").primaryKey(),
    nonce: text("nonce").notNull().unique(),
    status: verificationStatusEnum("status").default("pending").notNull(),

    phone: varchar("phone", { length: 15 }),
    firstName: text("first_name"),
    lastName: text("last_name"),

    // Set once the verification has been turned into an enquiry, so a single
    // tap cannot be replayed into many leads.
    consumedAt: timestamp("consumed_at", { withTimezone: true }),

    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
  },
  (t) => [index("idx_phone_verifications_created").on(t.createdAt.desc())],
);

/* -------------------------------------------------------------------------- */
/* Relations (for the Drizzle query API)                                      */
/* -------------------------------------------------------------------------- */

export const usersRelations = relations(users, ({ many }) => ({
  properties: many(properties),
  savedProperties: many(savedProperties),
  inquiries: many(inquiries),
}));

export const citiesRelations = relations(cities, ({ many }) => ({
  localities: many(localities),
  properties: many(properties),
}));

export const localitiesRelations = relations(localities, ({ one, many }) => ({
  city: one(cities, { fields: [localities.cityId], references: [cities.id] }),
  properties: many(properties),
}));

export const propertiesRelations = relations(properties, ({ one, many }) => ({
  city: one(cities, { fields: [properties.cityId], references: [cities.id] }),
  locality: one(localities, { fields: [properties.localityId], references: [localities.id] }),
  createdByUser: one(users, { fields: [properties.createdBy], references: [users.id] }),
  images: many(propertyImages),
  propertyAmenities: many(propertyAmenities),
  savedBy: many(savedProperties),
  inquiries: many(inquiries),
}));

export const propertyImagesRelations = relations(propertyImages, ({ one }) => ({
  property: one(properties, { fields: [propertyImages.propertyId], references: [properties.id] }),
}));

export const amenitiesRelations = relations(amenities, ({ many }) => ({
  propertyAmenities: many(propertyAmenities),
}));

export const propertyAmenitiesRelations = relations(propertyAmenities, ({ one }) => ({
  property: one(properties, {
    fields: [propertyAmenities.propertyId],
    references: [properties.id],
  }),
  amenity: one(amenities, {
    fields: [propertyAmenities.amenityId],
    references: [amenities.id],
  }),
}));

export const savedPropertiesRelations = relations(savedProperties, ({ one }) => ({
  user: one(users, { fields: [savedProperties.userId], references: [users.id] }),
  property: one(properties, { fields: [savedProperties.propertyId], references: [properties.id] }),
}));

export const inquiriesRelations = relations(inquiries, ({ one }) => ({
  property: one(properties, { fields: [inquiries.propertyId], references: [properties.id] }),
  user: one(users, { fields: [inquiries.userId], references: [users.id] }),
}));

/* -------------------------------------------------------------------------- */
/* Inferred types                                                             */
/* -------------------------------------------------------------------------- */

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type City = typeof cities.$inferSelect;
export type Locality = typeof localities.$inferSelect;
export type Property = typeof properties.$inferSelect;
export type NewProperty = typeof properties.$inferInsert;
export type PropertyImage = typeof propertyImages.$inferSelect;
export type Amenity = typeof amenities.$inferSelect;
export type Inquiry = typeof inquiries.$inferSelect;
export type NewInquiry = typeof inquiries.$inferInsert;

export type ListingType = (typeof listingTypeEnum.enumValues)[number];
export type PropertyType = (typeof propertyTypeEnum.enumValues)[number];
export type Furnishing = (typeof furnishingEnum.enumValues)[number];
export type FitoutStatus = (typeof fitoutStatusEnum.enumValues)[number];
export type PossessionStatus = (typeof possessionStatusEnum.enumValues)[number];
export type PropertyStatus = (typeof propertyStatusEnum.enumValues)[number];
export type InquiryStatus = (typeof inquiryStatusEnum.enumValues)[number];
export type UserRole = (typeof userRoleEnum.enumValues)[number];
