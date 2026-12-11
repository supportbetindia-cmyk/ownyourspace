import Link from "next/link";
import { count, desc, eq, sql } from "drizzle-orm";
import { ArrowRight, Plus } from "lucide-react";

import { db } from "@/db";
import { inquiries, localities, properties } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber, formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [[listingStats], [leadStats], recentLeads] = await Promise.all([
    db
      .select({
        total: count(),
        published: sql<number>`count(*) filter (where ${properties.isPublished})`.mapWith(Number),
        drafts: sql<number>`count(*) filter (where not ${properties.isPublished})`.mapWith(Number),
        noPhotos: sql<number>`count(*) filter (where not exists (
          select 1 from property_images pi where pi.property_id = ${properties.id}
        ))`.mapWith(Number),
      })
      .from(properties),
    db
      .select({
        total: count(),
        newLeads: sql<number>`count(*) filter (where ${inquiries.status} = 'new')`.mapWith(Number),
        thisWeek: sql<number>`count(*) filter (where ${inquiries.createdAt} > now() - interval '7 days')`.mapWith(
          Number,
        ),
      })
      .from(inquiries),
    db
      .select({
        id: inquiries.id,
        name: inquiries.name,
        phone: inquiries.phone,
        status: inquiries.status,
        createdAt: inquiries.createdAt,
        propertyTitle: properties.title,
        propertyId: properties.id,
        locality: localities.name,
        price: properties.price,
      })
      .from(inquiries)
      .innerJoin(properties, eq(properties.id, inquiries.propertyId))
      .innerJoin(localities, eq(localities.id, properties.localityId))
      .orderBy(desc(inquiries.createdAt))
      .limit(6),
  ]);

  const tiles = [
    { label: "Live listings", value: listingStats.published, href: "/admin/properties?status=published" },
    { label: "Drafts", value: listingStats.drafts, href: "/admin/properties?status=draft" },
    { label: "New enquiries", value: leadStats.newLeads, href: "/admin/inquiries?status=new" },
    { label: "Enquiries this week", value: leadStats.thisWeek, href: "/admin/inquiries" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm">
            {formatNumber(listingStats.total)} listings · {formatNumber(leadStats.total)} enquiries
          </p>
        </div>
        <Link href="/admin/properties/new" className={buttonVariants()}>
          <Plus size={16} /> Add a listing
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => (
          <Link key={tile.label} href={tile.href}>
            <Card className="hover:border-foreground/20 h-full transition-colors">
              <CardHeader className="pb-2">
                <CardTitle className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                  {tile.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold tabular-nums">{formatNumber(tile.value)}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {listingStats.noPhotos > 0 && (
        <Card className="border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30">
          <CardContent className="flex flex-wrap items-center gap-2 text-sm">
            <strong>{listingStats.noPhotos}</strong> listing
            {listingStats.noPhotos === 1 ? " has" : "s have"} no photos and cannot be published.
            <Link href="/admin/properties" className="underline underline-offset-4">
              Review them
            </Link>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Latest enquiries</CardTitle>
          <Link
            href="/admin/inquiries"
            className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-sm"
          >
            All enquiries <ArrowRight size={14} />
          </Link>
        </CardHeader>
        <CardContent className="space-y-1">
          {recentLeads.length === 0 && (
            <p className="text-muted-foreground py-6 text-center text-sm">
              No enquiries yet. They appear here as soon as someone contacts you about a listing.
            </p>
          )}
          {recentLeads.map((lead) => (
            <div
              key={lead.id}
              className="flex flex-wrap items-center gap-3 border-b py-3 last:border-0"
            >
              <div className="min-w-48 flex-1">
                <p className="text-sm font-medium">
                  {lead.name}{" "}
                  <a href={`tel:${lead.phone}`} className="text-muted-foreground font-normal">
                    {lead.phone}
                  </a>
                </p>
                <Link
                  href={`/admin/properties/${lead.propertyId}/edit`}
                  className="text-muted-foreground line-clamp-1 text-xs hover:underline"
                >
                  {lead.propertyTitle}
                </Link>
              </div>
              <span className="text-muted-foreground text-xs">{formatPrice(lead.price)}/mo</span>
              <Badge variant={lead.status === "new" ? "default" : "secondary"}>
                {lead.status.replaceAll("_", " ")}
              </Badge>
              <span className="text-muted-foreground w-24 text-right text-xs">
                {lead.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
