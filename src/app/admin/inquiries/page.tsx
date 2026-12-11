import Link from "next/link";
import { count, desc, eq, sql } from "drizzle-orm";
import { Download, Phone } from "lucide-react";

import { db } from "@/db";
import { cities, inquiries, inquiryStatusEnum, localities, properties } from "@/db/schema";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";

import { updateInquiryStatus } from "./actions";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  visit_scheduled: "Visit scheduled",
  closed: "Closed",
  spam: "Spam",
};

export default async function AdminInquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  const params = await searchParams;
  const status = typeof params.status === "string" ? params.status : "all";
  const isValidStatus = (inquiryStatusEnum.enumValues as readonly string[]).includes(status);

  const [rows, [counts]] = await Promise.all([
    db
      .select({
        id: inquiries.id,
        name: inquiries.name,
        phone: inquiries.phone,
        email: inquiries.email,
        message: inquiries.message,
        status: inquiries.status,
        createdAt: inquiries.createdAt,
        propertyId: properties.id,
        propertyTitle: properties.title,
        price: properties.price,
        locality: localities.name,
        city: cities.name,
      })
      .from(inquiries)
      .innerJoin(properties, eq(properties.id, inquiries.propertyId))
      .innerJoin(localities, eq(localities.id, properties.localityId))
      .innerJoin(cities, eq(cities.id, properties.cityId))
      .where(
        isValidStatus
          ? eq(inquiries.status, status as (typeof inquiryStatusEnum.enumValues)[number])
          : undefined,
      )
      .orderBy(desc(inquiries.createdAt)),
    db
      .select({
        all: count(),
        new: sql<number>`count(*) filter (where ${inquiries.status} = 'new')`.mapWith(Number),
        contacted: sql<number>`count(*) filter (where ${inquiries.status} = 'contacted')`.mapWith(Number),
        visit_scheduled: sql<number>`count(*) filter (where ${inquiries.status} = 'visit_scheduled')`.mapWith(Number),
        closed: sql<number>`count(*) filter (where ${inquiries.status} = 'closed')`.mapWith(Number),
        spam: sql<number>`count(*) filter (where ${inquiries.status} = 'spam')`.mapWith(Number),
      })
      .from(inquiries),
  ]);

  const tabs = [
    { key: "all", label: "All" },
    ...inquiryStatusEnum.enumValues.map((value) => ({ key: value, label: STATUS_LABEL[value] })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Enquiries</h1>
          <p className="text-muted-foreground text-sm">
            {counts.new} waiting for a first response
          </p>
        </div>
        <a href="/api/admin/inquiries/export" className={buttonVariants({ variant: "outline" })}>
          <Download size={16} /> Export CSV
        </a>
      </div>

      <div className="flex flex-wrap gap-1">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.key === "all" ? "/admin/inquiries" : `/admin/inquiries?status=${tab.key}`}
            aria-current={status === tab.key ? "page" : undefined}
            className="rounded-md px-3 py-1.5 text-sm transition-colors aria-[current=page]:bg-foreground aria-[current=page]:text-background hover:bg-muted"
          >
            {tab.label}{" "}
            <span className="tabular-nums opacity-60">
              {counts[tab.key as keyof typeof counts]}
            </span>
          </Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground py-16 text-center text-sm">
            No enquiries here.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {rows.map((row) => (
            <Card key={row.id}>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap items-start gap-4">
                  <div className="min-w-48 flex-1">
                    <p className="font-medium">{row.name}</p>
                    <p className="text-muted-foreground flex flex-wrap items-center gap-x-3 text-xs">
                      <a href={`tel:${row.phone}`} className="hover:text-foreground flex items-center gap-1">
                        <Phone size={12} /> {row.phone}
                      </a>
                      {row.email && (
                        <a href={`mailto:${row.email}`} className="hover:text-foreground">
                          {row.email}
                        </a>
                      )}
                    </p>
                  </div>

                  <div className="min-w-48 flex-1">
                    <Link
                      href={`/admin/properties/${row.propertyId}/edit`}
                      className="line-clamp-1 text-sm hover:underline"
                    >
                      {row.propertyTitle}
                    </Link>
                    <p className="text-muted-foreground text-xs">
                      {row.locality}, {row.city} · {formatPrice(row.price)}/mo
                    </p>
                  </div>

                  <form action={updateInquiryStatus} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={row.id} />
                    <select
                      name="status"
                      defaultValue={row.status}
                      className="border-input bg-background h-8 rounded-md border px-2 text-xs"
                      aria-label={`Status for ${row.name}`}
                    >
                      {inquiryStatusEnum.enumValues.map((value) => (
                        <option key={value} value={value}>
                          {STATUS_LABEL[value]}
                        </option>
                      ))}
                    </select>
                    <Button type="submit" size="sm" variant="outline">
                      Save
                    </Button>
                  </form>

                  <span className="text-muted-foreground w-28 text-right text-xs">
                    {row.createdAt.toLocaleString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                {row.message && (
                  <p className="bg-muted/50 rounded-md px-3 py-2 text-sm">{row.message}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
