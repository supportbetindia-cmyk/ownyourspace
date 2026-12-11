import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";

import { db } from "@/db";
import { users } from "@/db/schema";

function primaryEmail(data: {
  primary_email_address_id?: string | null;
  email_addresses: Array<{ id: string; email_address: string }>;
}) {
  return (
    data.email_addresses.find((email) => email.id === data.primary_email_address_id)
      ?.email_address ?? data.email_addresses[0]?.email_address
  );
}

export async function POST(request: NextRequest) {
  let event: Awaited<ReturnType<typeof verifyWebhook>>;

  try {
    event = await verifyWebhook(request);
  } catch (error) {
    console.error("Clerk webhook verification failed", error);
    return new Response("Invalid webhook signature", { status: 400 });
  }

  if (event.type === "user.created" || event.type === "user.updated") {
    const email = primaryEmail(event.data);
    if (!email) return new Response("User has no email address", { status: 422 });

    const fullName = [event.data.first_name, event.data.last_name].filter(Boolean).join(" ") || null;

    await db
      .insert(users)
      .values({
        id: event.data.id,
        email,
        fullName,
        avatarUrl: event.data.image_url,
      })
      .onConflictDoUpdate({
        target: users.id,
        set: { email, fullName, avatarUrl: event.data.image_url, updatedAt: new Date() },
      });
  }

  if (event.type === "user.deleted" && event.data.id) {
    await db.delete(users).where(eq(users.id, event.data.id));
  }

  return new Response("OK");
}
