import "server-only";

import { asc } from "drizzle-orm";

import { db } from "@/db";
import { amenities, cities, localities } from "@/db/schema";

import type { PropertyFormValues } from "./property-form";

/** Reference data every property form needs. */
export async function getFormOptions() {
  const [cityRows, localityRows, amenityRows] = await Promise.all([
    db
      .select({ id: cities.id, name: cities.name, state: cities.state })
      .from(cities)
      .orderBy(asc(cities.name)),
    db
      .select({ id: localities.id, name: localities.name, cityId: localities.cityId })
      .from(localities)
      .orderBy(asc(localities.name)),
    db
      .select({ id: amenities.id, name: amenities.name, category: amenities.category })
      .from(amenities)
      .orderBy(asc(amenities.id)),
  ]);

  return { cities: cityRows, localities: localityRows, amenities: amenityRows };
}

/** Every field the form controls, blank — used by /new. */
export const emptyProperty: PropertyFormValues = {
  title: "",
  description: "",
  price: "",
  maintenance: "",
  securityDeposit: "",
  isNegotiable: false,
  workstations: "",
  cabins: "",
  meetingRooms: "",
  carpetArea: "",
  builtUpArea: "",
  floorNo: "",
  totalFloors: "",
  furnishing: "",
  fitoutStatus: "",
  possessionStatus: "ready_to_move",
  lockInMonths: "",
  leaseDurationMonths: "",
  noticePeriodMonths: "",
  brokerage: "",
  ageYears: "",
  availableFrom: "",
  cityName: "",
  state: "",
  localityName: "",
  address: "",
  lat: "",
  lng: "",
  status: "available",
  isPublished: false,
  isFeatured: false,
  amenityIds: [],
  media: [],
};

/** Inputs are all strings; null becomes "" rather than "null". */
export const text = (value: string | number | null | undefined) =>
  value === null || value === undefined ? "" : String(value);
