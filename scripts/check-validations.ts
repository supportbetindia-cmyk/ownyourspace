/**
 * Assert-based checks for the property validation schema.
 *
 *   npm run check
 *
 * No test framework on purpose — this is the one thing that fails loudly if the
 * cross-field rules or the FormData coercion break.
 */
import { propertySchema, slugify } from "../src/lib/validations/property";
import { isTruecallerEndpoint, normalisePhone } from "../src/lib/truecaller";

let failures = 0;

function check(name: string, condition: boolean) {
  if (condition) {
    console.log(`  ok    ${name}`);
  } else {
    console.error(`  FAIL  ${name}`);
    failures++;
  }
}

/** A minimal listing that should always validate. */
const valid = {
  title: "40-Seat Plug & Play Office in Sector 63",
  price: "250000",
  carpetArea: "3200",
  fitoutStatus: "plug_and_play",
  cityName: "Noida",
  state: "Uttar Pradesh",
  localityName: "Sector 63",
  amenityIds: [],
  media: [],
};

const errorsFor = (input: Record<string, unknown>) => {
  const result = propertySchema.safeParse(input);
  return result.success ? null : result.error.flatten().fieldErrors;
};

console.log("property schema\n");

check("accepts a minimal valid listing", propertySchema.safeParse(valid).success);

// --- FormData arrives as strings; empty must mean "absent", not zero -------
const parsed = propertySchema.parse({ ...valid, workstations: "", maintenance: "" });
check("coerces numeric strings", parsed.price === 250000 && parsed.carpetArea === 3200);
check("empty string becomes undefined, not 0", parsed.workstations === undefined);
check("defaults isPublished to false", parsed.isPublished === false);
check("defaults possession to ready_to_move", parsed.possessionStatus === "ready_to_move");

// --- Required fields ------------------------------------------------------
check("rejects a short title", Boolean(errorsFor({ ...valid, title: "Office" })?.title));
check("rejects zero rent", Boolean(errorsFor({ ...valid, price: "0" })?.price));
check("rejects negative rent", Boolean(errorsFor({ ...valid, price: "-5000" })?.price));
check("rejects a missing fit-out", Boolean(errorsFor({ ...valid, fitoutStatus: "" })?.fitoutStatus));
check(
  "rejects an unknown fit-out value",
  Boolean(errorsFor({ ...valid, fitoutStatus: "penthouse" })?.fitoutStatus),
);

// --- Cross-field rules ----------------------------------------------------
check(
  "rejects floor above total floors",
  Boolean(errorsFor({ ...valid, floorNo: "12", totalFloors: "8" })?.floorNo),
);
check(
  "allows floor equal to total floors",
  !errorsFor({ ...valid, floorNo: "8", totalFloors: "8" }),
);
check(
  "rejects built-up smaller than carpet",
  Boolean(errorsFor({ ...valid, builtUpArea: "2000" })?.builtUpArea),
);
check(
  "rejects lock-in longer than the lease",
  Boolean(errorsFor({ ...valid, lockInMonths: "48", leaseDurationMonths: "36" })?.lockInMonths),
);
check(
  "rejects publishing with no photos",
  Boolean(errorsFor({ ...valid, isPublished: true })?.media),
);
check(
  "allows publishing with a photo",
  !errorsFor({
    ...valid,
    isPublished: true,
    media: [{ url: "https://example.com/a.jpg" }],
  }),
);
check(
  "rejects publishing with only a video",
  Boolean(
    errorsFor({
      ...valid,
      isPublished: true,
      media: [{ url: "https://example.com/a.mp4", type: "video" }],
    })?.media,
  ),
);
check(
  "allows a draft with no photos",
  !errorsFor({ ...valid, isPublished: false }),
);
check("rejects a blank city", Boolean(errorsFor({ ...valid, cityName: "" })?.cityName));
check(
  "rejects a blank locality",
  Boolean(errorsFor({ ...valid, localityName: "" })?.localityName),
);
check("allows a brand-new locality name", !errorsFor({ ...valid, localityName: "Sector 168" }));
check(
  "rejects a non-URL photo",
  Boolean(errorsFor({ ...valid, media: [{ url: "not-a-url" }] })?.media),
);

// --- Location slugs -------------------------------------------------------
// resolveLocation() matches cities and localities by slug, so typing a sector
// in any casing or spacing must reuse the existing row rather than duplicate it.
console.log("\nlocation slugs\n");

const variants = ["Sector 63", "sector 63", "Sector-63", "  SECTOR 63  ", "Sector  63"];
check("name variants collapse to one slug", new Set(variants.map(slugify)).size === 1);
check("slug is url-safe", slugify("Sector 63") === "sector-63");
check("distinct sectors stay distinct", slugify("Sector 63") !== slugify("Sector 62"));
check("numerals survive", slugify("Knowledge Park V") === "knowledge-park-v");
check("punctuation is stripped", slugify("Sector 63, Noida!") === "sector-63-noida");

// --- Truecaller callback guards -------------------------------------------
// /api/truecaller/callback is public and unauthenticated. These two functions
// are the only thing between an attacker and a forged "verified" lead, so they
// get the most adversarial cases in this file.
console.log("\ntruecaller callback guards\n");

check(
  "accepts a real Truecaller profile host",
  isTruecallerEndpoint("https://profile4-noneu.truecaller.com/v1/default"),
);
check("accepts the apex domain", isTruecallerEndpoint("https://truecaller.com/v1"));
check("rejects an attacker host", !isTruecallerEndpoint("https://evil.example.com/v1"));
check(
  "rejects a lookalike suffix",
  !isTruecallerEndpoint("https://truecaller.com.evil.example.com/v1"),
);
check("rejects a prefix trick", !isTruecallerEndpoint("https://nottruecaller.com/v1"));
check("rejects plain http", !isTruecallerEndpoint("http://profile4-noneu.truecaller.com/v1"));
check("rejects junk", !isTruecallerEndpoint("not a url"));

check("strips +91", normalisePhone("+919812345678") === "9812345678");
check("strips spaces and dashes", normalisePhone("+91 98123-45678") === "9812345678");
check("accepts a bare 10-digit", normalisePhone("9812345678") === "9812345678");
check("rejects a landline", normalisePhone("+911123456789") === null);
check("rejects too few digits", normalisePhone("98123") === null);
check("rejects a non-string", normalisePhone(12345) === null);

console.log(failures ? `\n${failures} check(s) failed.` : "\nAll checks passed.");
process.exit(failures ? 1 : 0);
