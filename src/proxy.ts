import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { users } from "@/db/schema";

const ONBOARDING_COOKIE = "realstate_onboarded";

const isAdminRoute = createRouteMatcher(["/admin(.*)"]);
const isAuthRoute = createRouteMatcher(["/sign-in(.*)", "/sign-up(.*)"]);
const isOnboardingRoute = createRouteMatcher(["/onboarding(.*)"]);
const isApiRoute = createRouteMatcher(["/api(.*)"]);

export default clerkMiddleware(async (auth, request) => {
  const { userId } = await auth();

  if (!userId || isAuthRoute(request) || isApiRoute(request)) return;

  const onboardingCookie = request.cookies.get(ONBOARDING_COOKIE)?.value;
  let dbUser: { phone: string | null; role: "user" | "admin" } | undefined;

  // The HTTP-only cookie avoids a database read on ordinary requests. It is
  // only an optimistic UX gate; sensitive operations still query the DB.
  if (onboardingCookie !== userId || isAdminRoute(request) || isOnboardingRoute(request)) {
    [dbUser] = await db
      .select({ phone: users.phone, role: users.role })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
  }

  if (isAdminRoute(request) && dbUser?.role !== "admin") {
    return new NextResponse("Not Found", { status: 404 });
  }

  if (isOnboardingRoute(request) && dbUser?.phone) {
    const response = NextResponse.redirect(new URL("/", request.url));
    response.cookies.set(ONBOARDING_COOKIE, userId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    return response;
  }

  if (!isOnboardingRoute(request) && onboardingCookie !== userId && !dbUser?.phone) {
    const onboardingUrl = new URL("/onboarding", request.url);
    onboardingUrl.searchParams.set("redirect_url", request.nextUrl.pathname);
    return NextResponse.redirect(onboardingUrl);
  }

  if (onboardingCookie !== userId && dbUser?.phone) {
    const response = NextResponse.next();
    response.cookies.set(ONBOARDING_COOKIE, userId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    return response;
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
