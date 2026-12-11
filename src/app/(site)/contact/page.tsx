import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Mail, MapPin, Phone } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { OfficeMap } from "@/components/office-map";

export const metadata: Metadata = {
  title: "Contact | OwnYourSpace",
  description:
    "Talk to the OwnYourSpace office leasing team in Sector 63, Noida. Call, email or send a brief and get a same-day reply.",
};

const DETAILS = [
  {
    Icon: Phone,
    label: "Call us",
    value: "+91 99999 99999",
    href: "tel:+919999999999",
    note: "Mon–Sat, 10:00–19:00",
  },
  {
    Icon: Mail,
    label: "Email",
    value: "hello@ownyourspace.in",
    href: "mailto:hello@ownyourspace.in",
    note: "Same-day reply in working hours",
  },
  {
    Icon: MapPin,
    label: "Head office",
    value: "Sector 63, Noida",
    href: "https://www.openstreetmap.org/?mlat=28.6274&mlon=77.3716#map=15/28.6274/77.3716",
    note: "Uttar Pradesh, India",
  },
  {
    Icon: Clock,
    label: "Hours",
    value: "Mon – Sat",
    href: null,
    note: "10:00 – 19:00 IST",
  },
] as const;

export default function ContactPage() {
  return (
    <main className="bg-background text-foreground">

      <section className="border-b border-border bg-white/[0.02]">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
          <span className="micro text-primary">Contact</span>
          <h1 className="mt-3 max-w-[16ch] text-[2.1rem] leading-[1.06] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
            Let&apos;s find your team&apos;s next floor.
          </h1>
          <p className="mt-4 max-w-[54ch] text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Call, email, or send a brief — seats, budget and a move-in date is enough to start. Most
            enquiries get a reply the same working day.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {DETAILS.map(({ Icon, label, value, href, note }) => {
              const body = (
                <>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full border border-white/15 text-primary transition-colors group-hover:border-primary/50">
                    <Icon className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="micro block text-muted-foreground">{label}</span>
                    <span className="mt-1 block font-semibold tracking-[-0.01em] text-foreground">
                      {value}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{note}</span>
                  </span>
                </>
              );
              return href ? (
                <a
                  key={label}
                  href={href}
                  className="group flex items-start gap-4 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-muted/40"
                >
                  {body}
                </a>
              ) : (
                <div key={label} className="flex items-start gap-4 rounded-xl border border-border bg-card p-5">
                  {body}
                </div>
              );
            })}

            <Link
              href="/#listings"
              className={buttonVariants({ className: "mt-1 h-11 w-full gap-2" })}
            >
              Browse listings <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <figure className="overflow-hidden rounded-xl border border-border bg-background">
            <OfficeMap className="h-[340px] lg:h-[560px]" />
            <figcaption className="flex items-center gap-2 border-t border-border px-5 py-3.5 text-xs text-muted-foreground">
              <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              OwnYourSpace — Sector 63, Noida, Uttar Pradesh
            </figcaption>
          </figure>
        </div>
      </section>
    </main>
  );
}
