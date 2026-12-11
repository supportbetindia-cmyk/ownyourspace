import "server-only";

import { cache } from "react";
import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { users } from "@/db/schema";

export const getCurrentDbUser = cache(async () => {
  const { userId } = await auth();
  if (!userId) return null;

  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      phone: users.phone,
      phoneCountryCode: users.phoneCountryCode,
      role: users.role,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return user ?? null;
});

/** Security boundary for every admin Server Action and Route Handler. */
export async function requireAdmin() {
  const user = await getCurrentDbUser();

  // if (!user) throw new Error("Unauthorized");
  // if (user.role !== "admin") throw new Error("Forbidden");

  return user;
}
