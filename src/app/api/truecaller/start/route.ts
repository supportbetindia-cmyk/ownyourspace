import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { phoneVerifications } from "@/db/schema";

/**
 * Mint a verification nonce for the Truecaller deep link.
 *
 * The nonce is generated here rather than in the browser so the callback can
 * only ever match a request we actually issued.
 */
export async function POST() {
  // Truecaller requires 8–64 characters.
  const nonce = randomUUID().replaceAll("-", "");

  await db.insert(phoneVerifications).values({ nonce });

  return Response.json({ nonce }, { headers: { "Cache-Control": "no-store" } });
}

/**
 * Polled by the browser while the Truecaller sheet is open.
 *
 * Returns the status only — never the phone number. The number stays on the
 * server and is attached to the enquiry there, so a visitor can't read someone
 * else's number by guessing nonces.
 */
export async function GET(request: Request) {
  const nonce = new URL(request.url).searchParams.get("nonce");
  if (!nonce) return Response.json({ status: "unknown" }, { status: 400 });

  const [row] = await db
    .select({
      status: phoneVerifications.status,
      firstName: phoneVerifications.firstName,
      lastName: phoneVerifications.lastName,
      consumedAt: phoneVerifications.consumedAt,
    })
    .from(phoneVerifications)
    .where(eq(phoneVerifications.nonce, nonce))
    .limit(1);

  if (!row) return Response.json({ status: "unknown" }, { status: 404 });

  return Response.json(
    {
      status: row.consumedAt ? "used" : row.status,
      // A first name is safe to show ("Verified as Rahul") and reassures the
      // visitor that the tap worked. The number is not sent back.
      name: [row.firstName, row.lastName].filter(Boolean).join(" ") || null,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
