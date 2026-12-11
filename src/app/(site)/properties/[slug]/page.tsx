import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { and, asc, desc, eq, ne, sql } from "drizzle-orm";
import { ArrowRight, Building2, Check, MapPin } from "lucide-react";

import { db } from "@/db";
import {
  amenities,
  cities,
  localities,
  properties,
  propertyAmenities,
  propertyImages,
} from "@/db/schema";
import { getCurrentDbUser } from "@/lib/auth";
import { formatArea, formatPrice } from "@/lib/format";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

import { EnquiryForm } from "./enquiry-form";
import { Gallery } from "./gallery";

export const dynamic = "force-dynamic";

const FITOUT_LABEL = {
  bare_shell: "Bare shell",
  warm_shell: "Warm shell",
  fully_fitted: "Fully fitted",
  plug_and_play: "Plug & play",
} as const;

const FURNISHING_LABEL = {
  unfurnished: "Unfurnished",
  semi_furnished: "Semi furnished",
  fully_furnished: "Fully furnished",
} as const;

/** Two-column label/value list used by the detail sections. */
function DetailList({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid gap-x-12 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="flex items-baseline justify-between gap-4 border-b border-white/10 py-3.5"
        >
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="figure text-right text-sm font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

async function getProperty(slug: string) {
  const [row] = await db
    .select({
      property: properties,
      city: cities.name,
      citySlug: cities.slug,
      locality: localities.name,
      state: cities.state,
    })
    .from(properties)
    .innerJoin(cities, eq(cities.id, properties.cityId))
    .innerJoin(localities, eq(localities.id, properties.localityId))
    .where(and(eq(properties.slug, slug), eq(properties.isPublished, true)))
    .limit(1);

  return row ?? null;
}

export async function generateMetadata({
  params,
}: PageProps<"/properties/[slug]">): Promise<Metadata> {
  const row = await getProperty((await params).slug);
  if (!row) return { title: "Listing not found" };

  const { locality } = row;
  const title = `Office Space for Rent in ${locality}, Noida | OwnYourSpace`;
  const description = `View office space for rent in ${locality}, Noida with details on rent, carpet area, furnishing, amenities, location and lease terms. Enquire with OwnYourSpace.`;

  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
  };
}

export default async function PropertyDetailPage({ params }: PageProps<"/properties/[slug]">) {
  const { slug } = await params;
  const row = await getProperty(slug);
  if (!row) notFound();

  const { property, city, locality } = row;

  const [photos, amenityRows, similar, user] = await Promise.all([
    db
      .select({ url: propertyImages.url, alt: propertyImages.alt, type: propertyImages.mediaType })
      .from(propertyImages)
      .where(eq(propertyImages.propertyId, property.id))
      .orderBy(asc(propertyImages.sortOrder)),
    db
      .select({ name: amenities.name, category: amenities.category })
      .from(propertyAmenities)
      .innerJoin(amenities, eq(amenities.id, propertyAmenities.amenityId))
      .where(eq(propertyAmenities.propertyId, property.id))
      .orderBy(asc(amenities.id)),
    // Same sector first, then anything within ±30% of the rent.
    db
      .select({
        slug: properties.slug,
        title: properties.title,
        price: properties.price,
        workstations: properties.workstations,
        carpetArea: properties.carpetArea,
        locality: localities.name,
        image: propertyImages.url,
      })
      .from(properties)
      .innerJoin(localities, eq(localities.id, properties.localityId))
      .leftJoin(
        propertyImages,
        and(eq(propertyImages.propertyId, properties.id), eq(propertyImages.isPrimary, true)),
      )
      .where(
        and(
          eq(properties.isPublished, true),
          ne(properties.id, property.id),
          sql`${properties.price} between ${Math.round(property.price * 0.7)} and ${Math.round(property.price * 1.3)}`,
        ),
      )
      .orderBy(
        sql`case when ${properties.localityId} = ${property.localityId} then 0 else 1 end`,
        desc(properties.isFeatured),
      )
      .limit(3),
    getCurrentDbUser(),
  ]);

  void db
    .update(properties)
    .set({ views: property.views + 1 })
    .where(eq(properties.id, property.id))
    .catch(() => {});

  const amenityNames = amenityRows.map((a) => a.name);
  const hasAmenity = (...keys: string[]) =>
    amenityNames.some((n) => keys.some((k) => n.toLowerCase().includes(k)));
  const yesNo = (v: boolean) => (v ? "Available" : "Not available");

  const furnishing = property.furnishing ? FURNISHING_LABEL[property.furnishing] : null;
  const availableFrom =
    property.availableFrom &&
    new Date(property.availableFrom).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  const availability =
    property.possessionStatus === "ready_to_move"
      ? availableFrom
        ? `Available from ${availableFrom}`
        : "Available now"
      : "Under construction";
  const floor =
    property.floorNo != null
      ? property.totalFloors
        ? `${property.floorNo} of ${property.totalFloors}`
        : String(property.floorNo)
      : null;

  // 1. Hero highlights.
  const highlights = [
    ["Monthly Rent", formatPrice(property.price)],
    property.carpetArea && ["Carpet Area", formatArea(property.carpetArea)],
    property.builtUpArea && ["Built-up Area", formatArea(property.builtUpArea)],
    furnishing && ["Furnishing", furnishing],
    floor && ["Floor", floor],
    ["Availability", availability],
  ].filter(Boolean) as [string, string][];

  // 3. Full property details.
  const details = [
    ["Monthly Rent", formatPrice(property.price)],
    property.carpetArea && ["Carpet Area", formatArea(property.carpetArea)],
    property.builtUpArea && ["Built-up Area", formatArea(property.builtUpArea)],
    floor && ["Floor", floor],
    property.totalFloors && ["Total Floors", String(property.totalFloors)],
    furnishing && ["Furnishing", furnishing],
    property.ageYears != null && [
      "Age of Property",
      property.ageYears === 0 ? "Newly built" : `${property.ageYears} years`,
    ],
    availableFrom && ["Available From", availableFrom],
    property.maintenance && ["Maintenance Charges", `${formatPrice(property.maintenance)}/mo`],
    property.securityDeposit && ["Security Deposit", formatPrice(property.securityDeposit)],
    ["Rent Negotiable", property.isNegotiable ? "Yes" : "No"],
    ["Location", `${locality}, ${city}`],
    property.address && ["Full Address", property.address],
  ].filter(Boolean) as [string, string][];

  // 4. Workspace details.
  const workspace = [
    property.workstations != null && ["Workstations", String(property.workstations)],
    property.cabins != null && ["Cabins", String(property.cabins)],
    property.meetingRooms != null && ["Meeting rooms", String(property.meetingRooms)],
    ["Conference Room", yesNo(hasAmenity("conference", "meeting") || Boolean(property.meetingRooms))],
    ["Reception", yesNo(hasAmenity("reception"))],
    ["Pantry", yesNo(hasAmenity("pantry", "cafeteria"))],
    ["Washrooms", yesNo(hasAmenity("washroom", "toilet", "restroom"))],
  ].filter(Boolean) as [string, string][];

  // 6. Fit-out & lease details.
  const lease = [
    property.fitoutStatus && ["Fit-Out Status", FITOUT_LABEL[property.fitoutStatus]],
    property.lockInMonths && ["Lock-in Period", `${property.lockInMonths} months`],
    property.leaseDurationMonths && ["Lease Duration", `${property.leaseDurationMonths} months`],
    property.noticePeriodMonths && ["Notice Period", `${property.noticePeriodMonths} months`],
    property.securityDeposit && ["Security Deposit", formatPrice(property.securityDeposit)],
    property.brokerage && ["Brokerage", property.brokerage],
  ].filter(Boolean) as [string, string][];

  // 7. FAQ (per-property answers).
  const faqs = [
    ["What is the monthly rent for this office space?", `The monthly rent is ${formatPrice(property.price)}, as mentioned in the property listing.`],
    property.carpetArea && [
      "What is the carpet area of this office?",
      `The carpet area of this office is ${formatArea(property.carpetArea)}.`,
    ],
    furnishing && ["Is this office furnished?", `The property is listed as ${furnishing}.`],
    ["When is this office available?", `The office is ${availability.toLowerCase()}, as mentioned in the property details.`],
    [
      "What amenities are available with this office?",
      "The available amenities are listed in the Amenities & Facilities section and depend on the individual property.",
    ],
    [
      "What are the lease terms for this office?",
      "The listing provides details such as lock-in period, lease duration, security deposit and brokerage, where applicable.",
    ],
    [
      "How can I enquire about this office?",
      "Use the enquiry form on this page and share your contact details and requirements. The OwnYourSpace team will follow up on your enquiry.",
    ],
  ].filter(Boolean) as [string, string][];

  // 7 (location) map — centred on the property's own coordinates.
  const lat = property.lat;
  const lng = property.lng;
  const mapEmbed =
    lat != null && lng != null
      ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.018}%2C${lat - 0.012}%2C${lng + 0.018}%2C${lat + 0.012}&layer=mapnik&marker=${lat}%2C${lng}`
      : null;
  const mapLink =
    lat != null && lng != null
      ? `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`
      : "https://www.openstreetmap.org/search?query=" + encodeURIComponent(`${locality}, Noida`);

  const h2 = "font-display text-2xl uppercase tracking-tight sm:text-3xl";

  return (
    <main className="bg-background text-foreground">

      <div className="mx-auto max-w-[1240px] px-5 pt-6 pb-24 sm:px-8 lg:pb-20">
        <nav
          aria-label="Breadcrumb"
          className="micro flex flex-wrap items-center gap-2 text-muted-foreground"
        >
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/?city=${row.citySlug}#listings`} className="hover:text-primary">
            {city}
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-foreground">
            {locality}
          </span>
        </nav>

        {/* 1. PROPERTY HERO */}
        <div className="mt-6 border-b border-white/10 pb-8">
          <Badge variant={property.possessionStatus === "ready_to_move" ? "default" : "secondary"}>
            {property.possessionStatus === "ready_to_move" ? "Ready to move" : "Under construction"}
          </Badge>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h1 className="font-display text-4xl uppercase leading-[0.95] tracking-tight sm:text-5xl lg:text-6xl">
                Office Space for Rent in {locality}, Noida
              </h1>
              <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
                {property.title} &middot; {locality}, {city}, {row.state}
              </p>
            </div>
            <div className="text-left sm:text-right">
            </div>
          </div>
          <p className="mt-5 max-w-[80ch] text-[15px] leading-relaxed text-muted-foreground">
            A closer look at the office space, its facilities, rental details and everything you need
            to know before making an inquiry.
          </p>

          <ul className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-3 lg:grid-cols-6">
            {highlights.map(([label, value]) => (
              <li key={label} className="bg-[#0e0e0e] p-4">
                <span className="micro block text-muted-foreground">{label}</span>
                <strong className="figure mt-1.5 block text-sm font-semibold">{value}</strong>
              </li>
            ))}
          </ul>

          <a href="#enquire" className={buttonVariants({ className: "mt-6 h-11 gap-2 px-6" })}>
            Enquire About This Office <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-9 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_368px] lg:gap-12">
          <div className="grid min-w-0 gap-12">
            <Gallery photos={photos} title={property.title} />

            {/* 2. ABOUT THE OFFICE */}
            <section>
              <h2 className={h2}>About This Office Space</h2>
              <p className="mt-4 max-w-[80ch] text-[15px] leading-[1.8] text-muted-foreground">
                Looking for an office space for rent in {locality}, Noida?{" "}
                {property.carpetArea
                  ? `This property offers ${formatArea(property.carpetArea)} of carpet area`
                  : "This property offers office space"}
                {furnishing ? ` with ${furnishing.toLowerCase()} interiors` : ""} and includes the
                facilities and workspace features mentioned in the listing. Go through the property
                details below to understand the space, rental terms and available amenities before
                making an inquiry.
              </p>
              {property.description && (
                <p className="mt-4 max-w-[80ch] text-[15px] leading-[1.8] whitespace-pre-line text-muted-foreground">
                  {property.description}
                </p>
              )}
            </section>

            {/* 3. PROPERTY DETAILS */}
            <section>
              <h2 className={`${h2} mb-5 border-b border-white/10 pb-3`}>Office Property Details</h2>
              <DetailList rows={details} />
            </section>

            {/* 4. WORKSPACE DETAILS */}
            <section>
              <h2 className={`${h2} mb-2`}>Workspace Details</h2>
              <p className="mb-5 max-w-[70ch] text-sm text-muted-foreground">
                See how the office is set up and what it offers for day-to-day work.
              </p>
              <DetailList rows={workspace} />
            </section>

            {/* 5. AMENITIES & FACILITIES */}
            {amenityNames.length > 0 && (
              <section>
                <h2 className={`${h2} mb-2`}>Amenities &amp; Facilities</h2>
                <p className="mb-5 max-w-[70ch] text-sm text-muted-foreground">
                  The available facilities for this office include:
                </p>
                <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                  {amenityNames.map((name) => (
                    <li
                      key={name}
                      className="flex items-center gap-2.5 border-b border-white/10 py-2.5 text-sm text-muted-foreground"
                    >
                      <Check className="size-4 shrink-0 text-primary" aria-hidden="true" /> {name}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* 6. FIT-OUT & LEASE DETAILS */}
            {lease.length > 0 && (
              <section>
                <h2 className={`${h2} mb-2`}>Fit-Out &amp; Lease Details</h2>
                <p className="mb-5 max-w-[70ch] text-sm text-muted-foreground">
                  Before making an inquiry, check the important rental and lease information for this
                  office.
                </p>
                <DetailList rows={lease} />
              </section>
            )}


            {/* 9. FAQ */}
            <section>
              <h2 className={`${h2} mb-5 border-b border-white/10 pb-3`}>
                Frequently Asked Questions
              </h2>
              <Accordion className="rounded-xl border border-white/10 bg-[#0e0e0e] px-5">
                {faqs.map(([q, a], i) => (
                  <AccordionItem key={i} value={`faq-${i}`}>
                    <AccordionTrigger className="py-4 text-[15px]">{q}</AccordionTrigger>
                    <AccordionContent className="max-w-[70ch] text-muted-foreground">
                      {a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          </div>

          {/* 8. PROPERTY ENQUIRY */}
          <aside id="enquire" className="lg:sticky lg:top-24">
            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <EnquiryForm
                propertyId={property.id}
                signedIn={Boolean(user)}
                signInHref={`/sign-in?redirect_url=/properties/${property.slug}`}
                defaults={{
                  name: user?.fullName ?? "",
                  phone: user?.phone ?? "",
                  email: user?.email ?? "",
                }}
              />
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 border-b border-border pb-3 text-xl font-semibold tracking-[-0.02em]">
              Similar space nearby
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((item) => (
                <Link
                  key={item.slug}
                  href={`/properties/${item.slug}`}
                  className="group overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md"
                >
                  <div className="relative aspect-[3/2] overflow-hidden bg-white/5">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="(max-width: 900px) 100vw, 30vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        unoptimized
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-ink-300">
                        <Building2 className="size-8" strokeWidth={1.2} aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <strong className="figure text-lg font-semibold tracking-tight">
                      {formatPrice(item.price)}
                      <span className="text-sm font-normal text-muted-foreground">/mo</span>
                    </strong>
                    <p className="mt-1.5 text-[15px] leading-snug font-medium">{item.title}</p>
                    <small className="mt-1.5 block text-[13px] text-muted-foreground">
                      {item.workstations ? `${item.workstations} seats · ` : ""}
                      {item.carpetArea ? formatArea(item.carpetArea) : ""} · {item.locality}
                    </small>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-primary">
                      View details <ArrowRight className="size-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 10. FINAL CTA */}
        <section className="mt-16 rounded-2xl border border-white/10 bg-white/[0.02] p-10 text-center">
          <h2 className="font-display text-3xl uppercase tracking-tight sm:text-4xl">
            Want to Know More About This Office?
          </h2>
          <p className="mx-auto mt-4 max-w-[60ch] text-[15px] leading-relaxed text-muted-foreground">
            Have questions about the space, availability or rental terms? Send your inquiry and
            connect with the OwnYourSpace team.
          </p>
          <a href="#enquire" className={buttonVariants({ className: "mt-6 h-11 gap-2 px-6" })}>
            Enquire About This Office <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </section>
      </div>

      {/* Phone-only booking bar: the enquiry form is a long scroll away. */}
      <div className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-between gap-4 border-t border-border bg-background px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
        <div>
          <strong className="figure block text-lg font-semibold tracking-tight">
            {formatPrice(property.price)}
          </strong>
          <small className="micro text-muted-foreground">
            per month{property.isNegotiable ? " · negotiable" : ""}
          </small>
        </div>
        <a href="#enquire" className={buttonVariants({ className: "h-11 shrink-0 px-6" })}>
          Enquire
        </a>
      </div>
    </main>
  );
}
