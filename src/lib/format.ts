/**
 * Indian-format display helpers.
 *
 * Prices are stored as whole rupees in a bigint (see src/db/schema.ts) and are
 * only ever converted to a display string here.
 */

const CRORE = 10_000_000;
const LAKH = 100_000;

/**
 * ₹2.45 Cr / ₹65.5 L / ₹42,000
 *
 * Indian real estate listings are read in lakh and crore, not millions — a
 * plain Intl.NumberFormat("en-IN") gives "₹2,45,00,000", which nobody scans.
 */
export function formatPrice(rupees: number): string {
  if (rupees >= CRORE) {
    const value = rupees / CRORE;
    return `₹${trimZeros(value.toFixed(2))} Cr`;
  }
  if (rupees >= LAKH) {
    const value = rupees / LAKH;
    return `₹${trimZeros(value.toFixed(2))} L`;
  }
  return `₹${new Intl.NumberFormat("en-IN").format(rupees)}`;
}

/** Monthly rent reads better with the period attached: "₹42,000/mo". */
export function formatRent(rupees: number): string {
  return `${formatPrice(rupees)}/mo`;
}

export function formatPriceByListing(rupees: number, listingType: "sale" | "rent"): string {
  return listingType === "rent" ? formatRent(rupees) : formatPrice(rupees);
}

/** 1234567 -> "12,34,567" */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN").format(value);
}

export function formatArea(sqft: number): string {
  return `${formatNumber(sqft)} sq.ft`;
}

/** "2.50" -> "2.5", "3.00" -> "3" */
function trimZeros(value: string): string {
  return value.replace(/\.?0+$/, "");
}
