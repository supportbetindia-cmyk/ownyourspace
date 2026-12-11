import { eq } from "drizzle-orm";

import { db } from "@/db";
import { phoneVerifications } from "@/db/schema";
import { isTruecallerEndpoint, normalisePhone } from "@/lib/truecaller";

/**
 * Truecaller posts here once the visitor taps "Continue" in the Truecaller app.
 *
 *   { requestId, accessToken, endpoint }          on success
 *   { requestId, status: "user_rejected" }        on refusal
 *
 * This endpoint is public and unauthenticated — Truecaller does not sign it —
 * so NOTHING in the body is trusted as fact. The phone number is never read
 * from here; we take the access token, call Truecaller ourselves, and use the
 * number from that server-to-server response.
 *
 * Register the public URL of this route at developer.truecaller.com.
 */


export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  const nonce = typeof body.requestId === "string" ? body.requestId : null;
  if (!nonce) return Response.json({ ok: false }, { status: 400 });

  // The nonce must be one we issued and still be awaiting an answer. This is
  // what stops a replayed or invented callback from creating a verification.
  const [pending] = await db
    .select({ id: phoneVerifications.id, createdAt: phoneVerifications.createdAt })
    .from(phoneVerifications)
    .where(eq(phoneVerifications.nonce, nonce))
    .limit(1);

  if (!pending) return Response.json({ ok: false }, { status: 404 });

  // Ten minutes is far longer than a real tap takes.
  if (Date.now() - pending.createdAt.getTime() > 10 * 60 * 1000) {
    await db
      .update(phoneVerifications)
      .set({ status: "failed" })
      .where(eq(phoneVerifications.id, pending.id));
    return Response.json({ ok: true });
  }

  if (body.status === "user_rejected" || !body.accessToken) {
    await db
      .update(phoneVerifications)
      .set({ status: "rejected" })
      .where(eq(phoneVerifications.id, pending.id));
    return Response.json({ ok: true });
  }

  const endpoint = typeof body.endpoint === "string" ? body.endpoint : "";
  const accessToken = typeof body.accessToken === "string" ? body.accessToken : "";

  if (!isTruecallerEndpoint(endpoint)) {
    // Someone tried to point the profile fetch at a host they control.
    await db
      .update(phoneVerifications)
      .set({ status: "failed" })
      .where(eq(phoneVerifications.id, pending.id));
    return Response.json({ ok: false }, { status: 400 });
  }

  let profile: Record<string, unknown>;
  try {
    const response = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`profile fetch ${response.status}`);
    profile = await response.json();
  } catch {
    await db
      .update(phoneVerifications)
      .set({ status: "failed" })
      .where(eq(phoneVerifications.id, pending.id));
    return Response.json({ ok: false }, { status: 502 });
  }

  const phoneNumbers = Array.isArray(profile.phoneNumbers) ? profile.phoneNumbers : [];
  const phone = normalisePhone(phoneNumbers[0]);

  if (!phone) {
    await db
      .update(phoneVerifications)
      .set({ status: "failed" })
      .where(eq(phoneVerifications.id, pending.id));
    return Response.json({ ok: false }, { status: 422 });
  }

  const name = (profile.name ?? {}) as { first?: string; last?: string };

  await db
    .update(phoneVerifications)
    .set({
      status: "verified",
      phone,
      firstName: typeof name.first === "string" ? name.first.slice(0, 100) : null,
      lastName: typeof name.last === "string" ? name.last.slice(0, 100) : null,
      verifiedAt: new Date(),
    })
    .where(eq(phoneVerifications.id, pending.id));

  return Response.json({ ok: true });
}
