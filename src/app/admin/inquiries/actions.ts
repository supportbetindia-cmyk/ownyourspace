"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { inquiries, inquiryStatusEnum } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export async function updateInquiryStatus(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const status = String(formData.get("status"));

  if (!Number.isInteger(id) || id <= 0) return;
  // Never trust a select's value — it is a client-controlled string.
  if (!(inquiryStatusEnum.enumValues as readonly string[]).includes(status)) return;

  await db
    .update(inquiries)
    .set({ status: status as (typeof inquiryStatusEnum.enumValues)[number] })
    .where(eq(inquiries.id, id));

  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
}
