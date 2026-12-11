import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ContentPage } from "@/components/content-page";
import { buttonVariants } from "@/components/ui/button";
import { SERVICES } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Services | OwnYourSpace",
  description:
    "Tenant representation, curated shortlists, viewings, lease negotiation and fit-out — office leasing in Noida handled end to end.",
};

const STEPS = [
  ["Brief", "A short call: seats, budget, move-in date and the commute that has to work."],
  ["Shortlist", "Three to five floors that genuinely fit, each with the all-in monthly number."],
  ["Viewings", "Back-to-back site visits arranged around your team's calendar."],
  ["Negotiate", "Rent, lock-in, notice and fit-out contribution, argued line by line."],
  ["Handover", "Paperwork, due diligence and the keys — we stay on it until you move in."],
] as const;

export default function ServicesPage() {
  return (
    <ContentPage
      eyebrow="Services"
      title="Office leasing, handled end to end."
      intro="We are a tenant-side team: we find the floor, run the numbers, negotiate the lease and see you through to move-in — so you can stay focused on the business."
    >
      <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
        {SERVICES.map(({ Icon, title, text }) => (
          <div key={title}>
            <span className="grid size-11 place-items-center rounded-lg bg-primary/10 text-primary">
              <Icon className="size-5" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <strong className="mt-4 block text-lg font-semibold tracking-[-0.01em] text-foreground">
              {title}
            </strong>
            <p className="!mt-2">{text}</p>
          </div>
        ))}
      </div>

      <h2>How an engagement runs</h2>
      <ol className="!mt-6 !list-none !pl-0">
        {STEPS.map(([title, text], index) => (
          <li key={title} className="flex gap-4 border-t border-border py-4 first:border-t-0">
            <span className="figure shrink-0 text-sm font-semibold text-primary">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>
              <strong className="block font-semibold text-foreground">{title}</strong>
              <span className="mt-1 block text-sm text-muted-foreground">{text}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="!mt-12 rounded-xl border border-border bg-white/[0.04] p-8 text-center">
        <strong className="block text-xl font-semibold tracking-[-0.01em] text-foreground">
          Tell us the brief.
        </strong>
        <p className="!mt-2">Seats, budget and a move-in date is enough to start.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/#listings" className={buttonVariants({ className: "h-11 gap-2 px-6" })}>
            Browse listings <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/contact"
            className={buttonVariants({ variant: "outline", className: "h-11 px-6" })}
          >
            Contact us
          </Link>
        </div>
      </div>
    </ContentPage>
  );
}
