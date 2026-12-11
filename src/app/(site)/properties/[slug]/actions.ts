"use server";

import { revalidatePath } from "next/cache";
import { and, eq, gt } from "drizzle-orm";

import { db } from "@/db";
import { inquiries, properties } from "@/db/schema";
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
