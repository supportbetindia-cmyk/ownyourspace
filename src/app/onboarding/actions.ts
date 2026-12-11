"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { db } from "@/db";
import { users } from "@/db/schema";
import { onboardingSchema } from "@/lib/validations/onboarding";

export type OnboardingActionState = {
  errors?: Partial<Record<"fullName" | "countryCode" | "phone", string[]>>;
  message?: string;
};

export async function completeOnboarding(
  _previousState: OnboardingActionState,
  formData: FormData,
): Promise<OnboardingActionState> {
  const { userId } = await auth();
  if (!userId) return { message: "Your session has expired. Please sign in again." };

  const parsed = onboardingSchema.safeParse({
    fullName: formData.get("fullName"),
    countryCode: formData.get("countryCode"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  // Webhooks are eventually consistent, so onboarding repairs/creates the row
  // synchronously if the user reaches this page before user.created arrives.
  const clerkUser = await currentUser();
  const email = clerkUser?.primaryEmailAddress?.emailAddress;
  if (!clerkUser || !email) return { message: "We could not load your account. Please try again." };

  await db
    .insert(users)
    .values({
      id: userId,
      email,
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      phoneCountryCode: parsed.data.countryCode,
      avatarUrl: clerkUser.imageUrl,
    })
    .onConflictDoUpdate({
      target: users.id,
      set: {
        email,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        phoneCountryCode: parsed.data.countryCode,
        avatarUrl: clerkUser.imageUrl,
        updatedAt: new Date(),
      },
    });

  (await cookies()).set("realstate_onboarded", userId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  const requestedRedirect = formData.get("redirectUrl");
  const redirectUrl =
    typeof requestedRedirect === "string" &&
    requestedRedirect.startsWith("/") &&
    !requestedRedirect.startsWith("//")
      ? requestedRedirect
      : "/";

  redirect(redirectUrl);
}
