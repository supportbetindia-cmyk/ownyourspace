import { z } from "zod";

import {
  fitoutStatusEnum,
  furnishingEnum,
  possessionStatusEnum,
  propertyStatusEnum,
} from "@/db/schema";

/**
 * Shared by the admin form and the server action — define it once so the two
 * can never disagree about what a valid listing is.
 *
 * Everything arrives from FormData as a string, so numbers are coerced and
 * empty strings are treated as "not provided" rather than as 0.
 */

const blankToUndefined = (value: unknown) =>
  value === "" || value === null || value === undefined ? undefined : value;

/** smallint columns top out at 32767. */
const optionalSmallint = (max = 32767) =>
  z.preprocess(blankToUndefined, z.coerce.number().int().min(0).max(max).optional());

const optionalText = (max: number) =>
  z.preprocess(blankToUndefined, z.string().trim().max(max).optional());

export const propertySchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(10, "Give the listing a descriptive title of at least 10 characters.")
      .max(160, "Title must be 160 characters or fewer."),
    description: optionalText(5000),

    // Monthly rent in whole rupees. Capped well above anything realistic so a
    // stray extra zero is caught rather than stored.
    price: z.coerce
      .number({ message: "Enter the monthly rent." })
      .int("Rent must be a whole number of rupees.")
      .positive("Rent must be greater than zero.")
      .max(100_000_000, "That rent looks wrong — check the number of zeroes."),
    maintenance: z.preprocess(
      blankToUndefined,
      z.coerce.number().int().min(0).max(10_000_000).optional(),
    ),
    securityDeposit: z.preprocess(
      blankToUndefined,
      z.coerce.number().int().min(0).max(1_000_000_000).optional(),
    ),
    isNegotiable: z.coerce.boolean().default(false),

    workstations: optionalSmallint(5000),
    cabins: optionalSmallint(500),
    meetingRooms: optionalSmallint(200),

    carpetArea: z.coerce
      .number({ message: "Enter the carpet area." })
      .int()
      .positive("Carpet area must be greater than zero.")
      .max(1_000_000),
    builtUpArea: z.preprocess(
      blankToUndefined,
      z.coerce.number().int().positive().max(1_000_000).optional(),
    ),

    floorNo: optionalSmallint(200),
    totalFloors: optionalSmallint(200),

    furnishing: z.preprocess(blankToUndefined, z.enum(furnishingEnum.enumValues).optional()),
    fitoutStatus: z.enum(fitoutStatusEnum.enumValues, {
      message: "Choose a fit-out status.",
    }),
    possessionStatus: z.enum(possessionStatusEnum.enumValues).default("ready_to_move"),

    lockInMonths: optionalSmallint(240),
    leaseDurationMonths: optionalSmallint(600),
    noticePeriodMonths: optionalSmallint(60),
    brokerage: optionalText(120),

    ageYears: optionalSmallint(200),
    availableFrom: z.preprocess(
      blankToUndefined,
      z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use the date picker.").optional(),
    ),

    // Typed freely, not picked from a list — the admin can add a sector we have
    // never seen. The action resolves these to city/locality rows, creating
    // them if needed, so area-wise search and /noida/sector-63 URLs keep working.
    cityName: z
      .string()
      .trim()
      .min(2, "Enter a city.")
      .max(80, "City name must be 80 characters or fewer."),
    state: optionalText(80),
    localityName: z
      .string()
      .trim()
      .min(2, "Enter a locality or sector.")
      .max(80, "Locality must be 80 characters or fewer."),
    address: optionalText(400),
    lat: z.preprocess(blankToUndefined, z.coerce.number().min(-90).max(90).optional()),
    lng: z.preprocess(blankToUndefined, z.coerce.number().min(-180).max(180).optional()),

    status: z.enum(propertyStatusEnum.enumValues).default("available"),
    isPublished: z.coerce.boolean().default(false),
    isFeatured: z.coerce.boolean().default(false),

    amenityIds: z.array(z.coerce.number().int().positive()).default([]),
    media: z
      .array(
        z.object({
          url: z.string().trim().url("Each file must have a valid URL."),
          type: z.enum(["image", "video"]).default("image"),
          key: z.string().trim().nullable().default(null),
        }),
      )
      .max(30, "30 files is plenty.")
      .default([]),
  })
  .refine((v) => v.totalFloors == null || v.floorNo == null || v.floorNo <= v.totalFloors, {
    message: "Floor number cannot be above the building's total floors.",
    path: ["floorNo"],
  })
  .refine((v) => v.builtUpArea == null || v.builtUpArea >= v.carpetArea, {
    message: "Built-up area cannot be smaller than carpet area.",
    path: ["builtUpArea"],
  })
  .refine(
    (v) =>
      v.leaseDurationMonths == null ||
      v.lockInMonths == null ||
      v.lockInMonths <= v.leaseDurationMonths,
    { message: "Lock-in cannot exceed the lease duration.", path: ["lockInMonths"] },
  )
  // A listing with no photo gets almost no enquiries, so publishing without one
  // is blocked — saving it as a draft is still fine. A video alone isn't enough:
  // the listing cards need a still image for their cover.
  .refine((v) => !v.isPublished || v.media.some((m) => m.type === "image"), {
    message: "Add at least one photo before publishing.",
    path: ["media"],
  });

export type PropertyInput = z.infer<typeof propertySchema>;
export type PropertyFieldErrors = Partial<Record<keyof PropertyInput, string[]>>;

/** One uploaded photo or video: its URL, kind, and Cloudinary public_id. */
export type MediaItem = PropertyInput["media"][number];

/** URL slug. For titles the caller appends a uniqueness suffix. */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}
