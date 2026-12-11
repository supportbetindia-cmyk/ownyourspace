import Image from "next/image";
import Link from "next/link";
import { and, count, desc, eq, sql } from "drizzle-orm";
import { ImageOff, Pencil, Plus, Star } from "lucide-react";

import { db } from "@/db";
import { cities, localities, properties, propertyImages } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatArea, formatPrice } from "@/lib/format";

import { ConfirmButton } from "../confirm-button";
import { deleteProperty, toggleFeatured, togglePublished } from "./actions";

export const dynamic = "force-dynamic";

const FITOUT_LABEL = {
  bare_shell: "Bare shell",
  warm_shell: "Warm shell",
  fully_fitted: "Fully fitted",
  plug_and_play: "Plug & play",
} as const;

const TABS = [
  { key: "all", label: "All" },
  { key: "published", label: "Live" },
  { key: "draft", label: "Drafts" },
] as const;

export default async function AdminPropertiesPage({
  searchParams,
}: PageProps<"/admin/properties">) {
  const params = await searchParams;
  const tab = typeof params.status === "string" ? params.status : "all";

  const rows = await db
    .select({
      id: properties.id,
      title: properties.title,
      price: properties.price,
      carpetArea: properties.carpetArea,
      workstations: properties.workstations,
      fitoutStatus: properties.fitoutStatus,
      status: properties.status,
      isPublished: properties.isPublished,
      isFeatured: properties.isFeatured,
      views: properties.views,
      locality: localities.name,
      city: cities.name,
      image: propertyImages.url,
      photoCount: sql<number>`(
        select count(*) from property_images pi where pi.property_id = ${properties.id}
      )`.mapWith(Number),
    })
    .from(properties)
    .innerJoin(cities, eq(cities.id, properties.cityId))
    .innerJoin(localities, eq(localities.id, properties.localityId))
    .leftJoin(
      propertyImages,
      and(eq(propertyImages.propertyId, properties.id), eq(propertyImages.isPrimary, true)),
    )
    .where(
      tab === "published"
        ? eq(properties.isPublished, true)
        : tab === "draft"
          ? eq(properties.isPublished, false)
          : undefined,
    )
    .orderBy(desc(properties.createdAt));

  const [counts] = await db
    .select({
      all: count(),
      published: sql<number>`count(*) filter (where ${properties.isPublished})`.mapWith(Number),
      draft: sql<number>`count(*) filter (where not ${properties.isPublished})`.mapWith(Number),
    })
    .from(properties);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Listings</h1>
          <p className="text-muted-foreground text-sm">
            {counts.published} live · {counts.draft} drafts
          </p>
        </div>
        <Link href="/admin/properties/new" className={buttonVariants()}>
          <Plus size={16} /> Add a listing
        </Link>
      </div>

      {params.error && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="text-sm">
            That listing has no photos yet, so it can&apos;t go live. Add at least one first.
          </CardContent>
        </Card>
      )}

      <div className="flex gap-1">
        {TABS.map((item) => (
          <Link
            key={item.key}
            href={item.key === "all" ? "/admin/properties" : `/admin/properties?status=${item.key}`}
            aria-current={tab === item.key ? "page" : undefined}
            className="rounded-md px-3 py-1.5 text-sm transition-colors aria-[current=page]:bg-foreground aria-[current=page]:text-background hover:bg-muted"
          >
            {item.label}{" "}
            <span className="text-muted-foreground aria-[current=page]:text-background/70 tabular-nums">
              {counts[item.key]}
            </span>
          </Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground py-16 text-center text-sm">
            Nothing here yet.{" "}
            <Link href="/admin/properties/new" className="text-foreground underline">
              Add your first listing
            </Link>
            .
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {rows.map((row) => (
            <Card key={row.id}>
              <CardContent className="flex flex-wrap items-center gap-4">
                <div className="bg-muted relative h-16 w-24 shrink-0 overflow-hidden rounded-md">
                  {row.image ? (
                    <Image
                      src={row.image}
                      alt=""
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="text-muted-foreground flex h-full items-center justify-center">
                      <ImageOff size={18} />
                    </div>
                  )}
                </div>

                <div className="min-w-56 flex-1">
                  <Link
                    href={`/admin/properties/${row.id}/edit`}
                    className="line-clamp-1 font-medium hover:underline"
                  >
                    {row.title}
                  </Link>
                  <p className="text-muted-foreground text-xs">
                    {row.locality}, {row.city} · {FITOUT_LABEL[row.fitoutStatus!] ?? "—"}
                    {row.workstations ? ` · ${row.workstations} seats` : ""}
                    {row.carpetArea ? ` · ${formatArea(row.carpetArea)}` : ""}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-medium tabular-nums">{formatPrice(row.price)}/mo</p>
                  <p className="text-muted-foreground text-xs tabular-nums">
                    {row.photoCount} photo{row.photoCount === 1 ? "" : "s"} · {row.views} views
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant={row.isPublished ? "default" : "secondary"}>
                    {row.isPublished ? "Live" : "Draft"}
                  </Badge>
                  {row.status !== "available" && (
                    <Badge variant="outline">{row.status.replaceAll("_", " ")}</Badge>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <form action={toggleFeatured}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="next" value={String(!row.isFeatured)} />
                    <Button
                      type="submit"
                      variant="ghost"
                      size="icon"
                      title={row.isFeatured ? "Remove from featured" : "Mark as featured"}
                    >
                      <Star
                        size={16}
                        className={row.isFeatured ? "fill-current text-amber-500" : ""}
                      />
                    </Button>
                  </form>

                  <Link
                    href={`/admin/properties/${row.id}/edit`}
                    title="Edit"
                    className={buttonVariants({ variant: "ghost", size: "icon" })}
                  >
                    <Pencil size={16} />
                  </Link>

                  <form action={togglePublished}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="next" value={String(!row.isPublished)} />
                    <Button type="submit" variant="outline" size="sm">
                      {row.isPublished ? "Unpublish" : "Publish"}
                    </Button>
                  </form>

                  <form action={deleteProperty}>
                    <input type="hidden" name="id" value={row.id} />
                    <ConfirmButton
                      message={`Delete “${row.title}”? Its photos and enquiries go too. This cannot be undone.`}
                      className="text-destructive hover:text-destructive"
                    >
                      Delete
                    </ConfirmButton>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
