import type { CSSProperties } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  IndianRupee,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Ruler,
  Search,
} from "lucide-react";
import { avg, count, desc, eq, sql, sum } from "drizzle-orm";

import { db } from "@/db";
import { cities, localities, properties, propertyImages } from "@/db/schema";
import { formatNumber } from "@/lib/format";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";
import { ContactForm } from "@/components/contact-form";
import { HeroShowcase } from "@/components/hero-showcase";
import { OfficeMap } from "@/components/office-map";
import { PropertyCard } from "@/components/property-card";
import { Reveal } from "@/components/reveal";
import { FAQS, REQUIREMENTS } from "@/lib/site-content";

export const dynamic = "force-dynamic";

const SHOWCASE_IMAGE = "/hero-building.webp";

const BUDGETS = [
  ["75000", "Up to ₹75,000"],
  ["150000", "Up to ₹1.5 L"],
  ["300000", "Up to ₹3 L"],
  ["600000", "Up to ₹6 L"],
] as const;

const CARPET = [
  ["1000", "Up to 1,000 sq.ft"],
  ["2500", "Up to 2,500 sq.ft"],
  ["5000", "Up to 5,000 sq.ft"],
  ["10000", "Up to 10,000 sq.ft"],
] as const;

// The property details shown on every listing (section 3 of the brief).
const LISTING_DETAILS = [
  "Monthly Rent",
  "Carpet Area",
  "Built-up Area",
  "Floor",
  "Furnishing",
  "Availability",
  "Amenities",
  "Location",
];

const WHY = [
  {
    title: "Search What Fits",
    text: "Start with your location, budget, area and workspace requirements.",
  },
  {
    title: "Know Before You Enquire",
    text: "See important property details in one place before you take the next step.",
  },
  {
    title: "Get Help When You Need It",
    text: "Have a question about a property? Send an inquiry and connect with the OwnYourSpace team.",
  },
];

const STEPS = [
  { title: "Search", text: "Tell us where you want your office, your budget and the space you need." },
  { title: "Shortlist", text: "Browse office spaces that match your requirements." },
  {
    title: "Check",
    text: "Look through the rent, area, furnishing, floor, amenities and other available property details.",
  },
  {
    title: "Enquire",
    text: "Found a space you like? Send an inquiry and our team will help you take the next step.",
  },
];

export default async function Home() {
  const published = eq(properties.isPublished, true);

  const [listings, [market], areaStats] = await Promise.all([
    db
      .select({
        id: properties.id,
        slug: properties.slug,
        title: properties.title,
        price: properties.price,
        pricePerSqft: properties.pricePerSqft,
        workstations: properties.workstations,
        cabins: properties.cabins,
        fitoutStatus: properties.fitoutStatus,
        possessionStatus: properties.possessionStatus,
        carpetArea: properties.carpetArea,
        featured: properties.isFeatured,
        locality: localities.name,
        city: cities.name,
        image: propertyImages.url,
      })
      .from(properties)
      .innerJoin(cities, eq(cities.id, properties.cityId))
      .innerJoin(localities, eq(localities.id, properties.localityId))
      .leftJoin(
        propertyImages,
        sql`${propertyImages.propertyId} = ${properties.id} and ${propertyImages.isPrimary}`,
      )
      .where(published)
      .orderBy(desc(properties.isFeatured), desc(properties.createdAt))
      .limit(6),
    db
      .select({
        floors: count(),
        sqft: sum(properties.carpetArea),
        rate: avg(properties.pricePerSqft),
        seats: sum(properties.workstations),
      })
      .from(properties)
      .where(published),
    db
      .select({
        locality: localities.name,
        city: cities.name,
        citySlug: cities.slug,
        total: count(),
        from: sql<number>`min(${properties.price})`,
      })
      .from(properties)
      .innerJoin(localities, eq(localities.id, properties.localityId))
      .innerJoin(cities, eq(cities.id, properties.cityId))
      .where(published)
      .groupBy(localities.id, cities.id)
      .orderBy(desc(count()))
      .limit(8),
  ]);

  const showcaseStats = [
    { value: formatNumber(market.floors), label: "Offices listed", sub: "Live, updated inventory" },
    {
      value: formatNumber(Number(market.sqft ?? 0)),
      label: "Sq.ft available",
      sub: "Across Noida micro-markets",
    },
    {
      value: market.rate ? `₹${Math.round(Number(market.rate))}` : "—",
      label: "Avg. rent / sq.ft",
      sub: "Benchmarked to the sector",
    },
    { label: "Enquiry support", sub: "Sales team follow-up" },
  ];

  const headingClass =
    "font-display mt-3 text-4xl uppercase leading-[0.95] tracking-tight sm:text-5xl lg:text-6xl";

  return (
    <main id="top" className="dark grain bg-background text-foreground">
    
                                                                                                                                                                       
      <HeroShowcase image={SHOWCASE_IMAGE} stats={showcaseStats} browseHref="#featured" />


      {/* --------------------------------------------- intro: what you need */}
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-[1120px] px-5 py-14 text-center sm:px-8 lg:py-16">
          <Reveal>
            <span className="micro text-primary">Start with what matters</span>
            <h2 className={`${headingClass} mx-auto`}>
              Your search starts with what you need
            </h2>
            <p className="mx-auto mt-5 max-w-[86ch] text-[15px] leading-relaxed text-muted-foreground">
              Every business has a different idea of what makes an office work — a compact workspace,
              more room for the team, a furnished setup, or simply a location that suits your
              day-to-day. OwnYourSpace helps you find office space for rent in Noida around the
              things that matter to you, so you spend less time searching and more time finding the
              right fit.
            </p>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------- featured spaces */}
      <section id="featured" className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="micro text-primary">(01) — Featured office spaces</span>
            <h2 className={headingClass}>Spaces that could work for you</h2>
            <p className="mt-3 max-w-[80ch] text-sm leading-relaxed text-muted-foreground">
              Take a closer look at available office spaces in Noida and find the ones that match
              what you&apos;re looking for. See the details that matter before you enquire.
            </p>
          </div>
          <Link
            href="/properties"
            className={buttonVariants({ variant: "outline", className: "h-10 gap-2 px-5" })}
          >
            View All Office Spaces <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Reveal>

        <Reveal className="mt-7 flex flex-wrap gap-2">
          {LISTING_DETAILS.map((d) => (
            <span
              key={d}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-3 py-1.5 text-xs text-muted-foreground"
            >
              <Check className="size-3 text-primary" aria-hidden="true" /> {d}
            </span>
          ))}
        </Reveal>

        <Reveal stagger className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
          {listings.length > 0 && (
            <a
              href="#contact"
              className="group flex min-h-[280px] flex-col justify-between rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-7 transition-colors hover:border-primary/50 hover:bg-white/[0.04]"
            >
              <span className="font-display text-5xl leading-none text-white/12 transition-colors group-hover:text-primary/40">
                +
              </span>
              <span>
                <span className="font-display block text-xl uppercase tracking-tight text-foreground">
                  Tell us your brief
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-muted-foreground">
                  Can&apos;t see the right fit? Share your requirement and we&apos;ll send spaces
                  that match.
                </span>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-primary">
                  Enquire now
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </span>
            </a>
          )}
        </Reveal>
      </section>

      {/* ---------------------------------------------- search requirements */}
      <section id="requirements" className="border-t border-white/10 bg-white/[0.015]">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
          <Reveal className="flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
            <div>
              <span className="micro text-primary">(02) — Search by your requirements</span>
              <h2 className={headingClass}>Find an office that fits your requirements</h2>
            </div>
            <p className="max-w-[62ch] text-[15px] leading-relaxed text-muted-foreground">
              You already know what your office needs to have. Start your search with those
              requirements and narrow down the options that make sense for you.
            </p>
          </Reveal>

          <Reveal stagger className="mt-12 grid gap-x-14 md:grid-cols-2">
            {REQUIREMENTS.map(({ title, lead, text }, i) => (
              <div
                key={title}
                className="grid grid-cols-[3.5rem_1fr] items-baseline gap-x-5 border-t border-white/10 py-6"
              >
                <span className="font-display text-3xl text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-display text-2xl uppercase leading-none tracking-tight">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    <span className="text-foreground/90">{lead}</span> {text}
                  </p>
                </div>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------- why oys */}
      <section className="border-t border-white/10">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
          <Reveal className="max-w-[86ch]">
            <span className="micro text-primary">(03) — Why OwnYourSpace</span>
            <h2 className={headingClass}>Finding an office shouldn&apos;t feel like a job</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              The office search can get complicated quickly. Too many listings. Different details.
              Calls just to find out the basics. OwnYourSpace keeps things straightforward.
            </p>
          </Reveal>
          <Reveal stagger className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-3">
            {WHY.map(({ title, text }, i) => (
              <div key={title} className="bg-[#0e0e0e] p-8">
                <span className="font-display text-3xl text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display mt-5 text-xl uppercase tracking-tight">{title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------ how it works */}
      <section className="border-t border-white/10 bg-white/[0.015]">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
          <Reveal className="max-w-[86ch]">
            <span className="micro text-primary">(04) — How it works</span>
            <h2 className={headingClass}>From search to office, in a few simple steps</h2>
          </Reveal>
          <Reveal stagger className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ title, text }, i) => (
              <div key={title} className="bg-[#0e0e0e] p-7">
                <span className="font-display text-5xl leading-none text-white/12">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display mt-6 text-lg uppercase tracking-tight">{title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------- noida + coverage map */}
      <section id="coverage" className="border-t border-white/10">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
            <Reveal>
              <span className="micro text-primary">(05) — Offices across Noida</span>
              <h2 className={headingClass}>Looking for an office in Noida?</h2>
              <p className="mt-5 max-w-[66ch] text-[15px] leading-relaxed text-muted-foreground">
                Start your search with office spaces available across Noida. Whether you&apos;re
                setting up a new workspace, moving to a different location, or looking for a space
                that works better for your business, search by the requirements that matter to you.
              </p>
              <Link
                href="/properties"
                className={buttonVariants({ className: "mt-7 h-11 gap-2 px-6" })}
              >
                Explore Office Spaces <ArrowRight className="size-4" aria-hidden="true" />
              </Link>

              {areaStats.length > 0 && (
                <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-1 border-t border-white/10 pt-6 sm:grid-cols-3">
                  {areaStats.slice(0, 6).map((a) => (
                    <Link
                      key={`${a.city}-${a.locality}`}
                      href={`/properties?city=${a.citySlug}&q=${encodeURIComponent(a.locality)}`}
                      className="flex items-center justify-between gap-2 border-b border-white/5 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <span className="truncate">{a.locality}</span>
                      <span className="figure text-xs text-primary">{a.total}</span>
                    </Link>
                  ))}
                </div>
              )}
            </Reveal>

            <Reveal className="overflow-hidden rounded-xl border border-white/10">
              <OfficeMap className="h-[360px] lg:h-[460px]" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- for every business */}
      <section className="border-t border-white/10 bg-white/[0.015]">
        <div className="mx-auto max-w-[1120px] px-5 py-14 text-center sm:px-8 lg:py-18">
          <Reveal>
            <span className="micro text-primary">(06) — For every business</span>
            <h2 className={`${headingClass} mx-auto`}>
              The right office looks different for everyone
            </h2>
            <p className="mx-auto mt-5 max-w-[86ch] text-[15px] leading-relaxed text-muted-foreground">
              There isn&apos;t one perfect office for every business. What matters is whether the
              space works for your team, your budget, your location and the way you work. OwnYourSpace
              helps you search with those requirements in mind.
            </p>
            <div className="mx-auto mt-10 max-w-[66ch] border-t border-white/10 pt-8">
              <h3 className="font-display text-2xl uppercase tracking-tight">
                Your space. Your requirements.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Office space for rent in Noida — without making the search more complicated than it
                needs to be.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* --------------------------------------------------- quick assistance */}
      <section className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-8 px-5 py-16 sm:px-8 lg:py-20">
          <Reveal className="max-w-[76ch]">
            <span className="micro text-primary">(07) — Quick assistance</span>
            <h2 className={headingClass}>Found a space you want to know more about?</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              You shouldn&apos;t have to spend time figuring out who to contact. Send an enquiry
              about the property and the OwnYourSpace sales team will get in touch to help you with
              the next step.
            </p>
          </Reveal>
          <Reveal>
            <Link href="#contact" className={buttonVariants({ className: "h-12 gap-2 px-7" })}>
              Enquire About a Property <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------- faq */}
      <section id="faq" className="border-t border-white/10 bg-white/[0.015]">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:py-24">
          <Reveal>
            <span className="micro text-primary">(08) — FAQ</span>
            <h2 className={headingClass}>Frequently asked questions</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Everything about searching, comparing and enquiring on OwnYourSpace.
            </p>
          </Reveal>
          <Reveal>
            <Accordion className="rounded-xl border border-white/10 bg-[#0e0e0e] px-5">
              {FAQS.map((item, index) => (
                <AccordionItem key={item.q} value={`faq-${index}`}>
                  <AccordionTrigger className="py-4 text-[15px]">{item.q}</AccordionTrigger>
                  <AccordionContent className="max-w-[64ch] text-muted-foreground">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>

      {/* --------------------------------------------------------- final cta */}
      <section
        className="border-t border-white/10 bg-cover bg-center"
        style={
          {
            backgroundImage:
              "linear-gradient(#0a0a0af2,#0a0a0af2), url(/hero-building.webp)",
          } as CSSProperties
        }
      >
        <div className="mx-auto max-w-[1120px] px-5 py-24 text-center sm:px-8">
          <Reveal>
            <h2 className="font-display text-4xl uppercase leading-[0.95] tracking-tight sm:text-5xl">
              Still looking for the right office?
            </h2>
            <p className="mx-auto mt-5 max-w-[76ch] text-[15px] leading-relaxed text-white/70">
              Tell us what you&apos;re looking for and start your search for an office space in
              Noida.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/properties" className={buttonVariants({ className: "h-12 gap-2 px-7" })}>
                Find an Office <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="#contact"
                className={buttonVariants({
                  variant: "outline",
                  className: "h-12 border-white/20 bg-transparent px-7 text-white hover:bg-white hover:text-[#0a0a0a]",
                })}
              >
                Talk to Our Team
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ contact */}
      <section id="contact" className="border-t border-white/10">
        <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_0.8fr] lg:py-24">
          <Reveal>
            <span className="micro text-primary">Contact</span>
            <h2 className={headingClass}>Tell us what you&apos;re looking for</h2>
            <p className="mt-4 max-w-[72ch] text-[15px] leading-relaxed text-muted-foreground">
              Have a location, budget or space requirement in mind? Share a few details and the
              OwnYourSpace team will get in touch.
            </p>
            <div className="mt-8">
              <ContactForm />
            </div>
          </Reveal>

          <Reveal className="lg:pt-14">
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-7">
              <p className="font-display text-xl uppercase tracking-tight">OwnYourSpace</p>
              <p className="mt-1 text-sm text-muted-foreground">Noida, Uttar Pradesh</p>
              <div className="mt-6 grid gap-4 border-t border-white/10 pt-6 text-sm">
                <a href="tel:+919876543210" className="flex items-center gap-3 hover:text-primary">
                  <Phone className="size-4 text-primary" aria-hidden="true" /> +91 98765 43210
                </a>
                <a
                  href="mailto:hello@ownyourspace.in"
                  className="flex items-center gap-3 hover:text-primary"
                >
                  <Mail className="size-4 text-primary" aria-hidden="true" /> hello@ownyourspace.in
                </a>
                <a
                  href="https://wa.me/919876543210"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center gap-3 hover:text-primary"
                >
                  <MessageCircle className="size-4 text-primary" aria-hidden="true" /> +91 98765 43210
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
