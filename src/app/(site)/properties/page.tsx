import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, Check, IndianRupee, MapPin, Search } from "lucide-react";
import { and, count, desc, eq, ilike, lte, or, sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { cities, fitoutStatusEnum, localities, properties, propertyImages } from "@/db/schema";
import { formatNumber } from "@/lib/format";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";
import { PropertyCard } from "@/components/property-card";
import { Reveal } from "@/components/reveal";


export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Office Space in Noida | Office Space for Rent | OwnYourSpace",
  description:
    "Find office space for rent in Noida by location, budget, carpet area, furnishing and amenities. Explore available office spaces with OwnYourSpace.",
};

const FITOUT_LABEL: Record<(typeof fitoutStatusEnum.enumValues)[number], string> = {
  bare_shell: "Bare shell",
  warm_shell: "Warm shell",
  fully_fitted: "Fully fitted",
  plug_and_play: "Plug & play",
};

const BUDGETS = [
  ["75000", "Up to ₹75,000"],
  ["150000", "Up to ₹1.5 L"],
  ["300000", "Up to ₹3 L"],
  ["600000", "Up to ₹6 L"],
] as const;

// The filters described in the brief (section 2).
const FILTERS = [
  "Location",
  "Budget",
  "Carpet Area",
  "Furnishing",
  "Floor",
  "Facing",
  "Age of Property",
  "Amenities",
  "Ready to Move / Under Construction",
];

// The property details shown on every listing (section 3).
const PROPERTY_DETAILS = [
  "Monthly Rent",
  "Carpet Area",
  "Built-up Area",
  "Floor",
  "Furnishing",
  "Availability",
  "Amenities",
  "Location",
];

// Why search with OwnYourSpace (section 5).
const WHY = [
  {
    title: "Search by Your Requirements",
    text: "Choose your preferred location, budget, carpet area and other requirements to narrow down your options.",
  },
  {
    title: "See the Important Details",
    text: "Check rent, area, furnishing, floor, availability, amenities and location before deciding whether a space is worth enquiring about.",
  },
  {
    title: "Enquire When You're Ready",
    text: "Found an office you'd like to know more about? Send an inquiry and connect with the OwnYourSpace team for the next step.",
  },
];

// Office-spaces page FAQ (section 7).
const PAGE_FAQS = [
  {
    q: "What types of office spaces can I find in Noida?",
    a: "OwnYourSpace helps you find office spaces available for rent in Noida. You can narrow your search based on location, budget, carpet area, furnishing and amenities.",
  },
  {
    q: "How can I search for an office space in Noida?",
    a: "Start with your preferred location, budget and carpet area, then use additional filters to narrow down the available office spaces.",
  },
  {
    q: "Can I find furnished office space in Noida?",
    a: "Yes. Use the furnishing filter to find office spaces according to their available furnishing status.",
  },
  {
    q: "Can I search for an office by budget?",
    a: "Yes. Enter your preferred monthly rental budget to narrow down office spaces within your chosen range.",
  },
  {
    q: "Can I search by carpet area?",
    a: "Yes. Select your preferred carpet-area range to find office spaces closer to the amount of space your business needs.",
  },
  {
    q: "What should I consider when choosing an office space in Noida?",
    a: "Consider factors such as location, monthly rent, carpet area, furnishing, floor, availability and amenities based on your business requirements.",
  },
  {
    q: "What details can I see before enquiring about a property?",
    a: "Depending on the listing, you can see details such as monthly rent, carpet area, built-up area, floor, furnishing, availability, amenities and location.",
  },
  {
    q: "How do I enquire about an office space?",
    a: "Open the office listing you're interested in and submit an enquiry with your contact details and requirements.",
  },
];

const filtersSchema = z.object({
  city: z.string().max(100).catch(""),
  q: z.string().trim().max(100).catch(""),
  fitout: z.enum(fitoutStatusEnum.enumValues).optional().catch(undefined),
  budget: z
    .string()
    .regex(/^\d{1,9}$/)
    .optional()
    .catch(undefined),
  carpet: z
    .string()
    .regex(/^\d{1,9}$/)
    .optional()
    .catch(undefined),
});

export default async function ListingsPage({ searchParams }: PageProps<"/properties">) {
  const filters = filtersSchema.parse(await searchParams);
  const published = eq(properties.isPublished, true);
  const conditions = and(
    published,
    filters.city ? eq(cities.slug, filters.city) : undefined,
    filters.fitout ? eq(properties.fitoutStatus, filters.fitout) : undefined,
    filters.budget ? lte(properties.price, Number(filters.budget)) : undefined,
    filters.carpet ? lte(properties.carpetArea, Number(filters.carpet)) : undefined,
    filters.q
      ? or(ilike(properties.title, `%${filters.q}%`), ilike(localities.name, `%${filters.q}%`))
      : undefined,
  );

  const [listings, cityList, [total], fitoutCounts] = await Promise.all([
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
      .where(conditions)
      .orderBy(desc(properties.isFeatured), desc(properties.createdAt))
      .limit(48),
    db
      .select({ name: cities.name, slug: cities.slug })
      .from(cities)
      .where(eq(cities.isActive, true))
      .orderBy(cities.name),
    db
      .select({ value: count() })
      .from(properties)
      .innerJoin(cities, eq(cities.id, properties.cityId))
      .innerJoin(localities, eq(localities.id, properties.localityId))
      .where(conditions),
    db
      .select({ fitout: properties.fitoutStatus, total: count() })
      .from(properties)
      .where(published)
      .groupBy(properties.fitoutStatus),
  ]);

  const countFor = (fitout: string) => fitoutCounts.find((r) => r.fitout === fitout)?.total ?? 0;
  const hasFilters = Boolean(filters.city || filters.q || filters.fitout || filters.budget || filters.carpet);

  const chip = (values: Partial<typeof filters>) => {
    const params = new URLSearchParams();
    Object.entries({ ...filters, ...values }).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    const qs = params.toString();
    return qs ? `/properties?${qs}#listings` : "/properties#listings";
  };

  const heading = "font-display text-4xl uppercase leading-[0.95] tracking-tight sm:text-5xl lg:text-6xl";

  return (
    <main className="dark grain bg-background text-foreground">
     

      {/* ------------------------------------------------ 1. hero / intro */}
      <section className="border-b border-white/10 bg-white/[0.02]">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
          <span className="micro text-primary">Office spaces &middot; Noida</span>
          <h1 className="font-display mt-4 text-5xl uppercase leading-[0.92] tracking-tight sm:text-6xl lg:text-7xl">
            Office Space in Noida
          </h1>
          <p className="mt-5 max-w-[80ch] text-base leading-relaxed text-muted-foreground">
            Your office should fit the way you work, not the other way around. Find office space for
            rent in Noida based on your location, budget, carpet area, furnishing and workspace
            requirements.
          </p>
          <Link href="#search" className={buttonVariants({ className: "mt-7 h-11 gap-2 px-6" })}>
            Find Your Office <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ---------------------------------------------- 2. search & filter */}
      <section id="search" className="border-b border-white/10">
        <div className="mx-auto max-w-[1240px] px-5 pt-14 sm:px-8 lg:pt-20">
          <Reveal className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
            <h2 className={heading}>Find an Office That Fits</h2>
            <p className="max-w-[62ch] text-[15px] leading-relaxed text-muted-foreground">
              Start with the things you already know you need and narrow your search from there.
            </p>
          </Reveal>
          <Reveal className="mt-7 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <span
                key={f}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-3 py-1.5 text-xs text-muted-foreground"
              >
                <Check className="size-3 text-primary" aria-hidden="true" /> {f}
              </span>
            ))}
          </Reveal>
          <p className="mt-5 text-[13px] text-muted-foreground">
            Search by location or area &middot; Min Budget – Max Budget &middot; Min Area – Max Area
          </p>
        </div>

        {/* Functional filter bar (sticky as you scroll the results). */}
        <form
          action="/properties"
          className="sticky top-16 z-30 mt-8 border-y border-white/10 bg-background/85 backdrop-blur"
        >
          <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-2 px-5 py-3 sm:px-8">
            <input type="hidden" name="_" value="listings" />
            <label className="flex min-w-[150px] flex-1 items-center gap-2.5 rounded-lg border border-white/12 bg-white/[0.03] px-3 py-2.5">
              <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="micro block text-[9px] text-muted-foreground">Location</span>
                <select
                  name="city"
                  defaultValue={filters.city}
                  className="w-full cursor-pointer appearance-none bg-transparent text-sm font-medium outline-none"
                >
                  <option value="">All locations</option>
                  {cityList.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </span>
            </label>
            <label className="flex min-w-[150px] flex-1 items-center gap-2.5 rounded-lg border border-white/12 bg-white/[0.03] px-3 py-2.5">
              <Building2 className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="micro block text-[9px] text-muted-foreground">Fit-out</span>
                <select
                  name="fitout"
                  defaultValue={filters.fitout ?? ""}
                  className="w-full cursor-pointer appearance-none bg-transparent text-sm font-medium outline-none"
                >
                  <option value="">Any fit-out</option>
                  {fitoutStatusEnum.enumValues.map((t) => (
                    <option key={t} value={t}>
                      {FITOUT_LABEL[t]}
                    </option>
                  ))}
                </select>
              </span>
            </label>
            <label className="flex min-w-[150px] flex-1 items-center gap-2.5 rounded-lg border border-white/12 bg-white/[0.03] px-3 py-2.5">
              <IndianRupee className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="micro block text-[9px] text-muted-foreground">Max rent</span>
                <select
                  name="budget"
                  defaultValue={filters.budget ?? ""}
                  className="w-full cursor-pointer appearance-none bg-transparent text-sm font-medium outline-none"
                >
                  <option value="">Any budget</option>
                  {BUDGETS.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </span>
            </label>
            <label className="flex min-w-[150px] flex-[2] items-center gap-2.5 rounded-lg border border-white/12 bg-white/[0.03] px-3 py-2.5">
              <Search className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <input
                name="q"
                defaultValue={filters.q}
                placeholder="Search by location or area"
                maxLength={100}
                className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/70"
              />
            </label>
            <button type="submit" className={buttonVariants({ className: "h-11 px-6" })}>
              Search Offices
            </button>
          </div>
        </form>
      </section>

      {/* ------------------------------------------------- 3. listings */}
      <section id="listings" className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
        <Reveal>
          <h2 className={heading}>Office Spaces Available in Noida</h2>
          <p className="mt-4 max-w-[80ch] text-[15px] leading-relaxed text-muted-foreground">
            Explore available office spaces and see the details that matter before you make an
            enquiry.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {PROPERTY_DETAILS.map((d) => (
              <span
                key={d}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-3 py-1.5 text-xs text-muted-foreground"
              >
                <Check className="size-3 text-primary" aria-hidden="true" /> {d}
              </span>
            ))}
          </div>
        </Reveal>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          <Link
            href={chip({ fitout: undefined })}
            aria-current={!filters.fitout ? "page" : undefined}
            className={buttonVariants({
              variant: filters.fitout ? "outline" : "default",
              className: "h-9 shrink-0 px-4",
            })}
          >
            All space
          </Link>
          {fitoutStatusEnum.enumValues.map((t) => (
            <Link
              key={t}
              href={chip({ fitout: t })}
              aria-current={filters.fitout === t ? "page" : undefined}
              className={buttonVariants({
                variant: filters.fitout === t ? "default" : "outline",
                className: "h-9 shrink-0 px-4",
              })}
            >
              {FITOUT_LABEL[t]}
              <span className="figure ml-1.5 opacity-60">{countFor(t)}</span>
            </Link>
          ))}
          {hasFilters && (
            <Link
              href="/properties"
              className="ml-auto text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Clear all
            </Link>
          )}
        </div>

        {listings.length > 0 ? (
          <>
            <Reveal stagger className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </Reveal>
            {total.value > listings.length && (
              <p className="mt-10 border-t border-white/10 pt-6 text-sm text-muted-foreground">
                Showing {listings.length} of {formatNumber(total.value)} office spaces.
              </p>
            )}
          </>
        ) : (
          /* ------------------------------------------ 4. no-result */
          <div className="mt-8 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-16 text-center">
            <h2 className="font-display text-3xl uppercase tracking-tight sm:text-4xl">
              Can&apos;t Find What You&apos;re Looking For?
            </h2>
            <p className="mx-auto mt-4 max-w-[68ch] text-[15px] leading-relaxed text-muted-foreground">
              The right space may simply be outside your current search. Try adjusting your budget,
              area or location to see more available options. Still not finding an office that fits?
              Share your requirements with the OwnYourSpace team and tell us what you&apos;re looking
              for.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/properties" className={buttonVariants({ variant: "outline", className: "h-11 px-6" })}>
                Reset filters
              </Link>
              <Link href="/#contact" className={buttonVariants({ className: "h-11 gap-2 px-6" })}>
                Share Your Requirement <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* -------------------------------------------- 5. why search with oys */}
      <section className="border-t border-white/10 bg-white/[0.015]">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
          <Reveal className="max-w-[86ch]">
            <h2 className={heading}>A Simpler Way to Search for an Office</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              Finding office space can take time when every listing presents information differently.
              OwnYourSpace brings the details together so you can focus your search on the things that
              matter to your business.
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

          <Reveal className="mt-16 max-w-[86ch]">
            <h2 className={heading}>Looking for Office Space for Rent in Noida?</h2>
            <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-muted-foreground">
              <p>
                Finding an office starts with understanding what your business actually needs. You
                may be looking for a furnished office space, a particular carpet area, a specific
                location or a monthly rent that stays within your budget.
              </p>
              <p>
                OwnYourSpace helps you narrow down office spaces for rent in Noida according to these
                requirements, making it easier to find options worth considering. Search by location,
                budget, carpet area, furnishing and amenities to find an office space that fits the
                way you work.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------- 7. faq */}
      <section className="border-t border-white/10">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:py-20">
          <Reveal>
            <span className="micro text-primary">FAQ</span>
            <h2 className={`${heading} mt-3`}>Frequently Asked Questions</h2>
          </Reveal>
          <Reveal>
            <Accordion className="rounded-xl border border-white/10 bg-[#0e0e0e] px-5">
              {PAGE_FAQS.map((item, i) => (
                <AccordionItem key={item.q} value={`faq-${i}`}>
                  <AccordionTrigger className="py-4 text-[15px]">{item.q}</AccordionTrigger>
                  <AccordionContent className="max-w-[70ch] text-muted-foreground">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------- 8. final cta */}
      <section
        className="border-t border-white/10 bg-cover bg-center"
        style={{ backgroundImage: "linear-gradient(#0a0a0af2,#0a0a0af2), url(/hero-building.webp)" }}
      >
        <div className="mx-auto max-w-[1120px] px-5 py-20 text-center sm:px-8">
          <Reveal>
            <h2 className="font-display text-4xl uppercase leading-[0.95] tracking-tight sm:text-5xl lg:text-6xl">
              Still Looking for the Right Office?
            </h2>
            <p className="mx-auto mt-5 max-w-[70ch] text-[15px] leading-relaxed text-white/70">
              You know what your business needs. Now find a space that fits those requirements. Start
              your search for office space in Noida with OwnYourSpace.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="#search" className={buttonVariants({ className: "h-12 gap-2 px-7" })}>
                Find an Office <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/#contact"
                className={buttonVariants({
                  variant: "outline",
                  className: "h-12 border-white/20 bg-transparent px-7 text-white hover:bg-white hover:text-[#0a0a0a]",
                })}
              >
                Share Your Requirement
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

    
    </main>
  );
}
