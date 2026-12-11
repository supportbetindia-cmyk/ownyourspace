import { auth, currentUser } from "@clerk/nextjs/server";
import { Building2, Check } from "lucide-react";
import { redirect } from "next/navigation";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { OnboardingForm } from "./onboarding-form";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_url?: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const [clerkUser, params] = await Promise.all([currentUser(), searchParams]);
  const defaultName = clerkUser
    ? [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ")
    : "";

  return (
    <main className="dark grid min-h-screen bg-background text-foreground lg:grid-cols-[.9fr_1.1fr]">
      <section className="relative hidden overflow-hidden border-r border-white/10 bg-[#0e0e0e] p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -bottom-32 -left-32 size-96 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-md bg-white text-[11px] font-bold tracking-tight text-ink-900">OYS</span>
          <span className="text-[15px] font-semibold tracking-tight text-white">OwnYourSpace</span>
        </div>
        <div className="relative max-w-md"><p className="micro text-primary">Almost there</p><h1 className="mt-5 text-5xl font-medium leading-[1.05] tracking-[-0.055em] text-white">A smoother enquiry starts with one detail.</h1><ul className="mt-8 space-y-3 text-sm text-white/65"><li className="flex gap-2"><Check className="size-4 text-primary" /> Enquiries prefilled for you</li><li className="flex gap-2"><Check className="size-4 text-primary" /> No SMS verification charge</li></ul></div>
        <p className="relative text-sm text-white/55">Your details stay private.</p>
      </section>
      <section className="grid place-items-center px-5 py-16">
      <Card className="w-full max-w-md bg-card">
        <CardHeader>
          <div className="mb-3 grid size-10 place-items-center rounded-full bg-primary text-primary-foreground"><Building2 className="size-5" /></div>
          <CardTitle className="text-2xl tracking-[-0.035em]">One last step</CardTitle>
          <CardDescription>
            Add a mobile number so property enquiry forms are ready when you need them.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <OnboardingForm defaultName={defaultName} redirectUrl={params.redirect_url ?? "/"} />
        </CardContent>
      </Card>
      </section>
    </main>
  );
}
