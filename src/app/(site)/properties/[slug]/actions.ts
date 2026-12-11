"use server";

import { revalidatePath } from "next/cache";
import { and, eq, gt } from "drizzle-orm";

import { db } from "@/db";
import { inquiries, phoneVerifications, properties } from "@/db/schema";
import { getCurrentDbUser } from "@/lib/auth";
import { inquirySchema, type InquiryFieldErrors } from "@/lib/validations/inquiry";

export type InquiryActionState = {
  errors?: InquiryFieldErrors;
  message?: string;
  sent?: boolean;
};

export async function submitInquiry(
  _previous: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  
  const parsed = inquirySchema.safeParse({
    propertyId: formData.get("propertyId"),
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors as InquiryFieldErrors };
  }

  // Only published listings accept enquiries — a draft's id is guessable.
  const [property] = await db
    .select({ id: properties.id, slug: properties.slug })
    .from(properties)
    .where(and(eq(properties.id, parsed.data.propertyId), eq(properties.isPublished, true)))
    .limit(1);

  if (!property) return { message: "This listing is no longer available." };

  const [recent] = await db
    .select({ id: inquiries.id })
    .from(inquiries)
    .where(
      and(
        eq(inquiries.propertyId, property.id),
        gt(inquiries.createdAt, new Date(Date.now() - 60 * 60 * 1000)),
      ),
    )
    .limit(1);

  if (recent) {
    return { sent: true, message: "You have already enquired about this one — we'll call you." };
  }

  await db.insert(inquiries).values({
    propertyId: property.id,
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email,
    message: parsed.data.message || null,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");

  return { sent: true };
}


export async function submitVerifiedInquiry(
  _previous: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  const nonce = String(formData.get("nonce") ?? "");
  const propertyId = Number(formData.get("propertyId"));
  const message = String(formData.get("message") ?? "").trim().slice(0, 1000);

  if (!nonce || !Number.isInteger(propertyId) || propertyId <= 0) {
    return { message: "Something went wrong. Please try again." };
  }

  const [verification] = await db
    .select()
    .from(phoneVerifications)
    .where(eq(phoneVerifications.nonce, nonce))
    .limit(1);

  if (!verification || verification.status !== "verified" || !verification.phone) {
    return { message: "We couldn't confirm your number. Please try again." };
  }

  // One tap, one lead — a replayed nonce must not create a second enquiry.
  if (verification.consumedAt) {
    return { sent: true, message: "We already have your details — we'll call you shortly." };
  }

  const [property] = await db
    .select({ id: properties.id })
    .from(properties)
    .where(and(eq(properties.id, propertyId), eq(properties.isPublished, true)))
    .limit(1);

  if (!property) return { message: "This listing is no longer available." };

  const name = [verification.firstName, verification.lastName].filter(Boolean).join(" ").trim();

  await db.insert(inquiries).values({
    propertyId: property.id,
    userId: null,
    name: name || "Truecaller visitor",
    phone: verification.phone,
    email: null,
    message: message || null,
  });

  await db
    .update(phoneVerifications)
    .set({ consumedAt: new Date() })
    .where(eq(phoneVerifications.id, verification.id));

  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");

  return { sent: true };
}
