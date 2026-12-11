import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { ChevronLeft } from "lucide-react";

import { db } from "@/db";
import { cities, localities, properties, propertyAmenities, propertyImages } from "@/db/schema";
import { Badge } from "@/components/ui/badge";

import { updateProperty } from "../../actions";
import { getFormOptions, text } from "../../form-data";
import { PropertyForm } from "../../property-form";

export const dynamic = "force-dynamic";

export default async function EditPropertyPage({
  params,
}: PageProps<"/admin/properties/[id]/edit">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [options, [row], amenityRows, imageRows] = await Promise.all([
    getFormOptions(),
    db
      .select({
        property: properties,
        cityName: cities.name,
        state: cities.state,
        localityName: localities.name,
      })
      .from(properties)
      .innerJoin(cities, eq(cities.id, properties.cityId))
      .innerJoin(localities, eq(localities.id, properties.localityId))
      .where(eq(properties.id, id))
      .limit(1),
    db
      .select({ amenityId: propertyAmenities.amenityId })
      .from(propertyAmenities)
      .where(eq(propertyAmenities.propertyId, id)),
    db
      .select({
        url: propertyImages.url,
        type: propertyImages.mediaType,
        key: propertyImages.key,
      })
      .from(propertyImages)
      .where(eq(propertyImages.propertyId, id))
      .orderBy(asc(propertyImages.sortOrder)),
  ]);

  if (!row) notFound();
  const { property, cityName, state, localityName } = row;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/properties"
          className="text-muted-foreground hover:text-foreground mb-2 inline-flex items-center gap-1 text-sm"
        >
          <ChevronLeft size={15} /> Listings
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">Edit listing</h1>
          <Badge variant={property.isPublished ? "default" : "secondary"}>
            {property.isPublished ? "Live" : "Draft"}
          </Badge>
        </div>
        <p className="text-muted-foreground text-sm">
          {property.views} view{property.views === 1 ? "" : "s"} ·{" "}
          {property.isPublished ? (
            <Link href={`/properties/${property.slug}`} className="underline underline-offset-4">
              View on site
            </Link>
          ) : (
            "Not visible to the public"
          )}
        </p>
      </div>

      <PropertyForm
        action={updateProperty}
        {...options}
        initial={{
          id: property.id,
          title: property.title,
          description: text(property.description),
          price: text(property.price),
          maintenance: text(property.maintenance),
          securityDeposit: text(property.securityDeposit),
          isNegotiable: property.isNegotiable,
          workstations: text(property.workstations),
          cabins: text(property.cabins),
          meetingRooms: text(property.meetingRooms),
          carpetArea: text(property.carpetArea),
          builtUpArea: text(property.builtUpArea),
          floorNo: text(property.floorNo),
          totalFloors: text(property.totalFloors),
          furnishing: text(property.furnishing),
          fitoutStatus: text(property.fitoutStatus),
          possessionStatus: property.possessionStatus,
          lockInMonths: text(property.lockInMonths),
          leaseDurationMonths: text(property.leaseDurationMonths),
          noticePeriodMonths: text(property.noticePeriodMonths),
          brokerage: text(property.brokerage),
          ageYears: text(property.ageYears),
          availableFrom: text(property.availableFrom),
          cityName,
          state,
          localityName,
          address: text(property.address),
          lat: text(property.lat),
          lng: text(property.lng),
          status: property.status,
          isPublished: property.isPublished,
          isFeatured: property.isFeatured,
          amenityIds: amenityRows.map((row) => row.amenityId),
          media: imageRows.map((row) => ({ url: row.url, type: row.type, key: row.key })),
        }}
      />
    </div>
  );
}
