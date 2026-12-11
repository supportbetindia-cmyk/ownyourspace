"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { cities, localities, properties, propertyAmenities, propertyImages } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import {
  propertySchema,
  slugify,
  type MediaItem,
  type PropertyFieldErrors,
} from "@/lib/validations/property";

import type { PropertyFormValues } from "./property-form";

export type PropertyActionState = {
  errors?: PropertyFieldErrors;
  message?: string;
  /**
   * What the admin actually typed, echoed back.
   *
   * React 19 resets a `<form action={…}>` once the action resolves, which wipes
   * every uncontrolled input. On a failed submit we hand the values back so the
   * form can re-render them instead of making someone retype 30 fields.
   */
  values?: PropertyFormValues;
  /** Changes per submit so the form can remount with the echoed values. */
  nonce?: number;
};

/** FormData -> the all-strings shape the form renders from. */
function formValues(formData: FormData): PropertyFormValues {
  const str = (key: string) => String(formData.get(key) ?? "");
  const id = Number(formData.get("id"));

  return {
    id: Number.isInteger(id) && id > 0 ? id : undefined,
    title: str("title"),
    description: str("description"),
    price: str("price"),
    maintenance: str("maintenance"),
    securityDeposit: str("securityDeposit"),
    isNegotiable: formData.has("isNegotiable"),
    workstations: str("workstations"),
    cabins: str("cabins"),
    meetingRooms: str("meetingRooms"),
    carpetArea: str("carpetArea"),
    builtUpArea: str("builtUpArea"),
    floorNo: str("floorNo"),
    totalFloors: str("totalFloors"),
    furnishing: str("furnishing"),
    fitoutStatus: str("fitoutStatus"),
    possessionStatus: str("possessionStatus") || "ready_to_move",
    lockInMonths: str("lockInMonths"),
    leaseDurationMonths: str("leaseDurationMonths"),
    noticePeriodMonths: str("noticePeriodMonths"),
    brokerage: str("brokerage"),
    ageYears: str("ageYears"),
    availableFrom: str("availableFrom"),
    cityName: str("cityName"),
    state: str("state"),
    localityName: str("localityName"),
    address: str("address"),
    lat: str("lat"),
    lng: str("lng"),
    status: str("status") || "available",
    isPublished: formData.has("isPublished"),
    isFeatured: formData.has("isFeatured"),
    amenityIds: formData.getAll("amenityIds").map(Number).filter(Number.isInteger),
    media: parseMedia(formData),
  };
}

/**
 * The form posts one JSON-encoded hidden input per photo/video (url/type/key).
 * Bad JSON is dropped rather than failing the whole save.
 */
function parseMedia(formData: FormData): MediaItem[] {
  return formData.getAll("media").flatMap((raw) => {
    try {
      const m = JSON.parse(String(raw)) as Partial<MediaItem>;
      if (!m || typeof m.url !== "string" || !m.url.trim()) return [];
      return [
        {
          url: m.url.trim(),
          type: m.type === "video" ? "video" : "image",
          key: typeof m.key === "string" && m.key.trim() ? m.key.trim() : null,
        },
      ];
    } catch {
      return [];
    }
  });
}

/** Every early return from a submit goes through here, so nothing is ever lost. */
function invalid(
  formData: FormData,
  result: { errors?: PropertyFieldErrors; message?: string },
): PropertyActionState {
  return { ...result, values: formValues(formData), nonce: Date.now() };
}

/** FormData -> the shape propertySchema expects. */
function readForm(formData: FormData) {
  const value = (key: string) => formData.get(key);
  return {
    title: value("title"),
    description: value("description"),
    price: value("price"),
    maintenance: value("maintenance"),
    securityDeposit: value("securityDeposit"),
    isNegotiable: formData.has("isNegotiable"),
    workstations: value("workstations"),
    cabins: value("cabins"),
    meetingRooms: value("meetingRooms"),
    carpetArea: value("carpetArea"),
    builtUpArea: value("builtUpArea"),
    floorNo: value("floorNo"),
    totalFloors: value("totalFloors"),
    furnishing: value("furnishing"),
    fitoutStatus: value("fitoutStatus"),
    possessionStatus: value("possessionStatus"),
    lockInMonths: value("lockInMonths"),
    leaseDurationMonths: value("leaseDurationMonths"),
    noticePeriodMonths: value("noticePeriodMonths"),
    brokerage: value("brokerage"),
    ageYears: value("ageYears"),
    availableFrom: value("availableFrom"),
    cityName: value("cityName"),
    state: value("state"),
    localityName: value("localityName"),
    address: value("address"),
    lat: value("lat"),
    lng: value("lng"),
    status: value("status"),
    isPublished: formData.has("isPublished"),
    isFeatured: formData.has("isFeatured"),
    amenityIds: formData.getAll("amenityIds"),
    media: parseMedia(formData),
  };
}

/**
 * Turn a typed city + locality into ids, creating either if it's new.
 *
 * Matching is by slug, so "Sector 63", "sector 63" and "Sector-63" all resolve
 * to the same row instead of quietly creating duplicates.
 */
async function resolveLocation(
  cityName: string,
  stateName: string | undefined,
  localityName: string,
): Promise<{ cityId: number; localityId: number } | { errors: PropertyFieldErrors }> {
  const citySlug = slugify(cityName);

  let [city] = await db
    .select({ id: cities.id })
    .from(cities)
    .where(eq(cities.slug, citySlug))
    .limit(1);

  if (!city) {
    // `state` is NOT NULL, and we only need it the first time a city appears.
    if (!stateName) {
      return {
        errors: { state: [`“${cityName}” is new — add its state to create it.`] },
      };
    }
    [city] = await db
      .insert(cities)
      .values({ name: cityName, state: stateName, slug: citySlug })
      .returning({ id: cities.id });
  }

  const localitySlug = slugify(localityName);

  let [locality] = await db
    .select({ id: localities.id })
    .from(localities)
    .where(and(eq(localities.cityId, city.id), eq(localities.slug, localitySlug)))
    .limit(1);

  if (!locality) {
    [locality] = await db
      .insert(localities)
      .values({ cityId: city.id, name: localityName, slug: localitySlug })
      .returning({ id: localities.id });
  }

  return { cityId: city.id, localityId: locality.id };
}

/** Columns shared by insert and update. */
function toRow(data: ReturnType<typeof propertySchema.parse>, location: {
  cityId: number;
  localityId: number;
}) {
  return {
    title: data.title,
    description: data.description ?? null,
    listingType: "rent" as const,
    propertyType: "office" as const,
    price: data.price,
    // Derived, not asked for — the form shows it as read-only.
    pricePerSqft: Math.round(data.price / data.carpetArea),
    maintenance: data.maintenance ?? null,
    securityDeposit: data.securityDeposit ?? null,
    isNegotiable: data.isNegotiable,
    workstations: data.workstations ?? null,
    cabins: data.cabins ?? null,
    meetingRooms: data.meetingRooms ?? null,
    carpetArea: data.carpetArea,
    builtUpArea: data.builtUpArea ?? null,
    plotArea: null,
    floorNo: data.floorNo ?? null,
    totalFloors: data.totalFloors ?? null,
    furnishing: data.furnishing ?? null,
    fitoutStatus: data.fitoutStatus,
    possessionStatus: data.possessionStatus,
    lockInMonths: data.lockInMonths ?? null,
    leaseDurationMonths: data.leaseDurationMonths ?? null,
    noticePeriodMonths: data.noticePeriodMonths ?? null,
    brokerage: data.brokerage ?? null,
    ageYears: data.ageYears ?? null,
    availableFrom: data.availableFrom ?? null,
    cityId: location.cityId,
    localityId: location.localityId,
    address: data.address ?? null,
    lat: data.lat ?? null,
    lng: data.lng ?? null,
    status: data.status,
    isPublished: data.isPublished,
    isFeatured: data.isFeatured,
  };
}

/**
 * Replace the amenity links and image rows for a property.
 *
 * Delete-then-insert rather than diffing: at ~20 rows per listing the write
 * cost is irrelevant and it keeps ordering correct for free.
 */
async function replaceRelations(
  propertyId: number,
  amenityIds: number[],
  media: MediaItem[],
) {
  await db.delete(propertyAmenities).where(eq(propertyAmenities.propertyId, propertyId));
  if (amenityIds.length) {
    await db
      .insert(propertyAmenities)
      .values(amenityIds.map((amenityId) => ({ propertyId, amenityId })));
  }

  await db.delete(propertyImages).where(eq(propertyImages.propertyId, propertyId));
  if (media.length) {
    // The card cover must be a still, so isPrimary lands on the first image even
    // when a video is ordered first in the gallery.
    const coverIndex = media.findIndex((m) => m.type === "image");
    await db.insert(propertyImages).values(
      media.map((m, index) => ({
        propertyId,
        url: m.url,
        key: m.key,
        mediaType: m.type,
        sortOrder: index,
        isPrimary: index === coverIndex,
      })),
    );
  }
}

function revalidate(id?: number) {
  revalidatePath("/admin");
  revalidatePath("/admin/properties");
  revalidatePath("/");
  if (id) revalidatePath(`/admin/properties/${id}/edit`);
}

export async function createProperty(
  _previous: PropertyActionState,
  formData: FormData,
): Promise<PropertyActionState> {
  const admin = await requireAdmin();

  const parsed = propertySchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return invalid(formData, {
      errors: parsed.error.flatten().fieldErrors as PropertyFieldErrors,
    });
  }

  const location = await resolveLocation(
    parsed.data.cityName,
    parsed.data.state,
    parsed.data.localityName,
  );
  if ("errors" in location) return invalid(formData, { errors: location.errors });

  const row = toRow(parsed.data, location);

  // Insert first, then fold the id into the slug — guarantees uniqueness
  // without a retry loop when two offices share a title and sector.
  const [created] = await db
    .insert(properties)
    .values({
      ...row,
      slug: `${slugify(row.title)}-${Date.now().toString(36)}`,
      createdBy: admin.id,
    })
    .returning({ id: properties.id });

  await db
    .update(properties)
    .set({ slug: `${slugify(row.title)}-${created.id}` })
    .where(eq(properties.id, created.id));

  await replaceRelations(created.id, parsed.data.amenityIds, parsed.data.media);

  revalidate(created.id);
  redirect(`/admin/properties?created=${created.id}`);
}

export async function updateProperty(
  _previous: PropertyActionState,
  formData: FormData,
): Promise<PropertyActionState> {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return invalid(formData, { message: "That listing no longer exists." });
  }

  const parsed = propertySchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return invalid(formData, {
      errors: parsed.error.flatten().fieldErrors as PropertyFieldErrors,
    });
  }

  const location = await resolveLocation(
    parsed.data.cityName,
    parsed.data.state,
    parsed.data.localityName,
  );
  if ("errors" in location) return invalid(formData, { errors: location.errors });

  const row = toRow(parsed.data, location);

  const [updated] = await db
    .update(properties)
    .set({ ...row, slug: `${slugify(row.title)}-${id}` })
    .where(eq(properties.id, id))
    .returning({ id: properties.id });

  if (!updated) return invalid(formData, { message: "That listing no longer exists." });

  await replaceRelations(id, parsed.data.amenityIds, parsed.data.media);

  revalidate(id);
  redirect(`/admin/properties?updated=${id}`);
}

export async function togglePublished(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const next = formData.get("next") === "true";
  if (!Number.isInteger(id) || id <= 0) return;

  if (next) {
    // Mirror the schema rule: never let a photo-less listing go live.
    const [photo] = await db
      .select({ id: propertyImages.id })
      .from(propertyImages)
      .where(eq(propertyImages.propertyId, id))
      .limit(1);
    if (!photo) {
      redirect(`/admin/properties?error=${id}`);
    }
  }

  await db.update(properties).set({ isPublished: next }).where(eq(properties.id, id));
  revalidate(id);
}

export async function toggleFeatured(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;

  await db
    .update(properties)
    .set({ isFeatured: formData.get("next") === "true" })
    .where(eq(properties.id, id));
  revalidate(id);
}

export async function deleteProperty(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;

  // property_images, property_amenities and saved_properties cascade.
  await db.delete(properties).where(eq(properties.id, id));
  revalidate();
  redirect("/admin/properties?deleted=1");
}
