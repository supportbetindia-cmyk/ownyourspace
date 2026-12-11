import { desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { cities, inquiries, localities, properties } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

/**
 * Escape a CSV cell.
 *
 * The leading apostrophe on +, -, = and @ stops Excel and Google Sheets from
 * treating a pasted value as a formula — a lead whose name starts with "=" is
 * a spreadsheet injection otherwise.
 */
function cell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return new Response("Forbidden", { status: 403 });
  }

  const rows = await db
    .select({
      id: inquiries.id,
      createdAt: inquiries.createdAt,
      name: inquiries.name,
      phone: inquiries.phone,
      email: inquiries.email,
      message: inquiries.message,
      status: inquiries.status,
      property: properties.title,
      rent: properties.price,
      locality: localities.name,
      city: cities.name,
    })
    .from(inquiries)
    .innerJoin(properties, eq(properties.id, inquiries.propertyId))
    .innerJoin(localities, eq(localities.id, properties.localityId))
    .innerJoin(cities, eq(cities.id, properties.cityId))
    .orderBy(desc(inquiries.createdAt));

  const headers = [
    "ID",
    "Received",
    "Name",
    "Phone",
    "Email",
    "Status",
    "Property",
    "Locality",
    "City",
    "Monthly rent",
    "Message",
  ];

  const csv = [
    headers.map(cell).join(","),
    ...rows.map((row) =>
      [
        row.id,
        row.createdAt.toISOString(),
        row.name,
        row.phone,
        row.email,
        row.status,
        row.property,
        row.locality,
        row.city,
        row.rent,
        row.message,
      ]
        .map(cell)
        .join(","),
    ),
  ].join("\r\n");

  const date = new Date().toISOString().slice(0, 10);

  return new Response(`﻿${csv}`, {
    headers: {
      // The BOM makes Excel read it as UTF-8 rather than mangling names.
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ownyourspace-enquiries-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
