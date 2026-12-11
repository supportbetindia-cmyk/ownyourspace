import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, DoorClosed, LayoutGrid, MapPin, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatNumber, formatPrice } from "@/lib/format";

const FITOUT_LABEL = {
  bare_shell: "Bare shell",
  warm_shell: "Warm shell",
  fully_fitted: "Fully fitted",
  plug_and_play: "Plug & play",
} as const;

export type PropertyCardData = {
  slug: string;
  title: string;
  price: number;
  pricePerSqft: number | null;
  workstations: number | null;
  cabins: number | null;
  fitoutStatus: keyof typeof FITOUT_LABEL | null;
  possessionStatus: "ready_to_move" | "under_construction";
  carpetArea: number | null;
  featured: boolean;
  locality: string;
  city: string;
  image: string | null;
};

export function PropertyCard({ property, sizes }: { property: PropertyCardData; sizes?: string }) {
  const facts = [
    { Icon: Users, label: "Seats", value: property.workstations != null ? formatNumber(property.workstations) : "—" },
    { Icon: DoorClosed, label: "Cabins", value: property.cabins != null ? formatNumber(property.cabins) : "—" },
    { Icon: LayoutGrid, label: "Carpet", value: property.carpetArea ? formatNumber(property.carpetArea) : "—" },
  ];

  return (
    <article className="edge-glow group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_-20px_rgba(255,107,26,0.35)]">
      <div className="relative aspect-[3/2] overflow-hidden bg-white/5">
        {property.image ? (
          <Image
            src={property.image}
            alt=""
            fill
            sizes={sizes ?? "(max-width: 640px) 82vw, (max-width: 1024px) 50vw, 33vw"}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            unoptimized
          />
        ) : (
          <div className="grid h-full place-items-center text-white/20">
            <Building2 className="size-10" strokeWidth={1.2} aria-hidden="true" />
          </div>
        )}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {property.fitoutStatus && (
            <Badge className="bg-background/95 text-foreground backdrop-blur">
              {FITOUT_LABEL[property.fitoutStatus]}
            </Badge>
          )}
          {property.featured && <Badge>Featured</Badge>}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="figure text-xl font-semibold tracking-tight">
            {formatPrice(property.price)}
            <span className="text-sm font-normal text-muted-foreground">/mo</span>
          </span>
          {property.pricePerSqft && (
            <span className="figure text-xs text-muted-foreground">
              ₹{formatNumber(property.pricePerSqft)}/sq.ft
            </span>
          )}
        </div>

        <h3 className="mt-2.5 text-[15px] leading-snug font-semibold tracking-[-0.01em]">
          <Link href={`/properties/${property.slug}`} className="hover:text-primary">
            {/* Whole-card click target without nesting interactive elements. */}
            <span className="absolute inset-0 z-10" aria-hidden="true" />
            {property.title}
          </Link>
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
          {property.locality}, {property.city}
        </p>

        <dl className="mt-4 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-border bg-border">
          {facts.map(({ Icon, label, value }) => (
            <div key={label} className="bg-card px-2.5 py-2.5 text-center">
              <Icon className="mx-auto size-3.5 text-muted-foreground" strokeWidth={1.6} aria-hidden="true" />
              <dd className="figure mt-1.5 text-sm font-semibold">{value}</dd>
              <dt className="micro mt-0.5 text-[10px] text-muted-foreground">{label}</dt>
            </div>
          ))}
        </dl>

        <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-primary">
          View details
          <ArrowRight
            className="size-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </article>
  );
}
