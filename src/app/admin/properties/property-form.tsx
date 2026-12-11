"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { Film, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice } from "@/lib/format";
import type { MediaItem } from "@/lib/validations/property";
import type { PropertyActionState } from "./actions";
import { MediaUploader } from "./media-uploader";

type CityOption = { id: number; name: string; state: string };
type LocalityOption = { id: number; name: string; cityId: number };
type AmenityOption = { id: number; name: string; category: string | null };

export type PropertyFormValues = {
  id?: number;
  title: string;
  description: string;
  price: string;
  maintenance: string;
  securityDeposit: string;
  isNegotiable: boolean;
  workstations: string;
  cabins: string;
  meetingRooms: string;
  carpetArea: string;
  builtUpArea: string;
  floorNo: string;
  totalFloors: string;
  furnishing: string;
  fitoutStatus: string;
  possessionStatus: string;
  lockInMonths: string;
  leaseDurationMonths: string;
  noticePeriodMonths: string;
  brokerage: string;
  ageYears: string;
  availableFrom: string;
  cityName: string;
  state: string;
  localityName: string;
  address: string;
  lat: string;
  lng: string;
  status: string;
  isPublished: boolean;
  isFeatured: boolean;
  amenityIds: number[];
  media: MediaItem[];
};

const FITOUTS = [
  { value: "plug_and_play", label: "Plug & play", hint: "Furnished, wired, move in today" },
  { value: "fully_fitted", label: "Fully fitted", hint: "Partitions and cabling done" },
  { value: "warm_shell", label: "Warm shell", hint: "Floors, ceiling, HVAC, washrooms" },
  { value: "bare_shell", label: "Bare shell", hint: "Empty slab" },
];

const FURNISHINGS = [
  { value: "", label: "Not specified" },
  { value: "unfurnished", label: "Unfurnished" },
  { value: "semi_furnished", label: "Semi furnished" },
  { value: "fully_furnished", label: "Fully furnished" },
];

const STATUSES = [
  { value: "available", label: "Available" },
  { value: "under_offer", label: "Under offer" },
  { value: "rented", label: "Rented" },
];

/**
 * Native checkbox rather than the shadcn one.
 *
 * The shadcn Checkbox is built on Base UI, which renders a button plus a hidden
 * input — its `value` is not forwarded the way a checkbox group needs, so
 * `amenityIds` would submit as "on" repeated rather than as ids. A native input
 * is the right tool for a multi-value group in a plain form.
 */
function Tick({
  name,
  value,
  defaultChecked,
  children,
}: {
  name: string;
  value: string;
  defaultChecked?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input
        type="checkbox"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        className="accent-foreground size-4"
      />
      {children}
    </label>
  );
}

function Field({
  label,
  name,
  errors,
  hint,
  children,
}: {
  label: string;
  name?: string;
  errors?: string[];
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      {children}
      {hint && !errors?.length && <p className="text-muted-foreground text-xs">{hint}</p>}
      {errors?.map((error) => (
        <p key={error} className="text-destructive text-xs">
          {error}
        </p>
      ))}
    </div>
  );
}

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving…" : isEdit ? "Save changes" : "Create listing"}
    </Button>
  );
}

export function PropertyForm({
  action,
  initial,
  cities,
  localities,
  amenities,
}: {
  action: (state: PropertyActionState, formData: FormData) => Promise<PropertyActionState>;
  initial: PropertyFormValues;
  cities: CityOption[];
  localities: LocalityOption[];
  amenities: AmenityOption[];
}) {
  const [state, formAction] = useActionState<PropertyActionState, FormData>(action, {});
  const errors = state.errors ?? {};

  // React 19 resets the form once the action resolves, so on a failed submit we
  // render from what the admin typed rather than from the original record.
  // `nonce` changes per attempt and remounts the fields with those values.
  const values = state.values ?? initial;

  const [cityName, setCityName] = useState(initial.cityName);
  const [media, setMedia] = useState<MediaItem[]>(initial.media);
  const [price, setPrice] = useState(initial.price);
  const [carpetArea, setCarpetArea] = useState(initial.carpetArea);

  // The controlled fields above need no echo: React state is untouched by the
  // form reset, and `key` sits on <form>, which is below this component — so
  // remounting the fields does not clear them.

  // Suggest the localities of whichever city is currently typed; fall back to
  // all of them so the list is never empty while the admin is mid-word.
  const matchedCity = useMemo(
    () => cities.find((c) => c.name.toLowerCase() === cityName.trim().toLowerCase()),
    [cities, cityName],
  );
  const localitySuggestions = useMemo(
    () =>
      matchedCity
        ? localities.filter((l) => l.cityId === matchedCity.id)
        : localities,
    [localities, matchedCity],
  );
  const states = useMemo(
    () => [...new Set(cities.map((c) => c.state))].sort(),
    [cities],
  );

  const amenityGroups = useMemo(() => {
    const groups = new Map<string, AmenityOption[]>();
    for (const amenity of amenities) {
      const key = amenity.category ?? "other";
      groups.set(key, [...(groups.get(key) ?? []), amenity]);
    }
    return [...groups.entries()];
  }, [amenities]);

  // Shown live so a stray zero in the rent is obvious before saving.
  const perSqft =
    Number(price) > 0 && Number(carpetArea) > 0
      ? Math.round(Number(price) / Number(carpetArea))
      : null;

  function addMedia(item: MediaItem) {
    setMedia((current) =>
      current.some((m) => m.url === item.url) ? current : [...current, item],
    );
  }

  const coverUrl = media.find((m) => m.type === "image")?.url;

  return (
    <form action={formAction} className="space-y-6" key={state.nonce ?? "initial"}>
      {initial.id && <input type="hidden" name="id" value={initial.id} />}

      {state.message && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="text-sm">{state.message}</CardContent>
        </Card>
      )}

      {/* ---------------------------------------------------------------- */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">The basics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field
            label="Listing title"
            name="title"
            errors={errors.title}
            hint="What a tenant sees first. e.g. “40-Seat Plug & Play Office in Sector 63”"
          >
            <Input id="title" name="title" defaultValue={values.title} maxLength={160} required />
          </Field>

          <Field label="Description" name="description" errors={errors.description}>
            <Textarea
              id="description"
              name="description"
              defaultValue={values.description}
              rows={5}
              maxLength={5000}
            />
          </Field>

          <Field label="Fit-out status" errors={errors.fitoutStatus}>
            <div className="grid gap-2 sm:grid-cols-2">
              {FITOUTS.map((option) => (
                <label
                  key={option.value}
                  className="hover:bg-muted/50 has-checked:border-foreground flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors"
                >
                  <input
                    type="radio"
                    name="fitoutStatus"
                    value={option.value}
                    defaultChecked={values.fitoutStatus === option.value}
                    className="mt-1"
                    required
                  />
                  <span>
                    <span className="block text-sm font-medium">{option.label}</span>
                    <span className="text-muted-foreground block text-xs">{option.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Possession" name="possessionStatus" errors={errors.possessionStatus}>
              <select
                id="possessionStatus"
                name="possessionStatus"
                defaultValue={values.possessionStatus}
                className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
              >
                <option value="ready_to_move">Ready to move</option>
                <option value="under_construction">Under construction</option>
              </select>
            </Field>
            <Field label="Availability" name="status" errors={errors.status}>
              <select
                id="status"
                name="status"
                defaultValue={values.status}
                className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
              >
                {STATUSES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </CardContent>
      </Card>

      {/* ---------------------------------------------------------------- */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Rent &amp; charges</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field
              label="Monthly rent (₹)"
              name="price"
              errors={errors.price}
              hint={perSqft ? `₹${perSqft}/sq.ft · ${formatPrice(Number(price))}` : undefined}
            >
              <Input
                id="price"
                name="price"
                type="number"
                min={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </Field>
            <Field
              label="CAM / maintenance (₹ per month)"
              name="maintenance"
              errors={errors.maintenance}
            >
              <Input
                id="maintenance"
                name="maintenance"
                type="number"
                min={0}
                defaultValue={values.maintenance}
              />
            </Field>
            <Field label="Security deposit (₹)" name="securityDeposit" errors={errors.securityDeposit}>
              <Input
                id="securityDeposit"
                name="securityDeposit"
                type="number"
                min={0}
                defaultValue={values.securityDeposit}
              />
            </Field>
          </div>
          <Tick name="isNegotiable" value="true" defaultChecked={values.isNegotiable}>
            Rent is negotiable
          </Tick>
        </CardContent>
      </Card>

      {/* ---------------------------------------------------------------- */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Size &amp; capacity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field
              label="Carpet area (sq.ft)"
              name="carpetArea"
              errors={errors.carpetArea}
              hint="The number tenants filter on"
            >
              <Input
                id="carpetArea"
                name="carpetArea"
                type="number"
                min={1}
                value={carpetArea}
                onChange={(e) => setCarpetArea(e.target.value)}
                required
              />
            </Field>
            <Field label="Built-up area (sq.ft)" name="builtUpArea" errors={errors.builtUpArea}>
              <Input
                id="builtUpArea"
                name="builtUpArea"
                type="number"
                min={1}
                defaultValue={values.builtUpArea}
              />
            </Field>
            <Field
              label="Workstations / seats"
              name="workstations"
              errors={errors.workstations}
              hint="Leave blank for shell space"
            >
              <Input
                id="workstations"
                name="workstations"
                type="number"
                min={0}
                defaultValue={values.workstations}
              />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Private cabins" name="cabins" errors={errors.cabins}>
              <Input id="cabins" name="cabins" type="number" min={0} defaultValue={values.cabins} />
            </Field>
            <Field label="Meeting rooms" name="meetingRooms" errors={errors.meetingRooms}>
              <Input
                id="meetingRooms"
                name="meetingRooms"
                type="number"
                min={0}
                defaultValue={values.meetingRooms}
              />
            </Field>
            <Field label="Floor number" name="floorNo" errors={errors.floorNo}>
              <Input id="floorNo" name="floorNo" type="number" min={0} defaultValue={values.floorNo} />
            </Field>
            <Field label="Total floors" name="totalFloors" errors={errors.totalFloors}>
              <Input
                id="totalFloors"
                name="totalFloors"
                type="number"
                min={0}
                defaultValue={values.totalFloors}
              />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Furnishing" name="furnishing" errors={errors.furnishing}>
              <select
                id="furnishing"
                name="furnishing"
                defaultValue={values.furnishing}
                className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
              >
                {FURNISHINGS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Age of building (years)" name="ageYears" errors={errors.ageYears}>
              <Input id="ageYears" name="ageYears" type="number" min={0} defaultValue={values.ageYears} />
            </Field>
            <Field label="Available from" name="availableFrom" errors={errors.availableFrom}>
              <Input
                id="availableFrom"
                name="availableFrom"
                type="date"
                defaultValue={values.availableFrom}
              />
            </Field>
          </div>
        </CardContent>
      </Card>

      {/* ---------------------------------------------------------------- */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Lease terms</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-4">
          <Field label="Lock-in (months)" name="lockInMonths" errors={errors.lockInMonths}>
            <Input
              id="lockInMonths"
              name="lockInMonths"
              type="number"
              min={0}
              defaultValue={values.lockInMonths}
            />
          </Field>
          <Field
            label="Lease duration (months)"
            name="leaseDurationMonths"
            errors={errors.leaseDurationMonths}
          >
            <Input
              id="leaseDurationMonths"
              name="leaseDurationMonths"
              type="number"
              min={0}
              defaultValue={values.leaseDurationMonths}
            />
          </Field>
          <Field label="Notice period (months)" name="noticePeriodMonths" errors={errors.noticePeriodMonths}>
            <Input
              id="noticePeriodMonths"
              name="noticePeriodMonths"
              type="number"
              min={0}
              defaultValue={values.noticePeriodMonths}
            />
          </Field>
          <Field label="Brokerage" name="brokerage" errors={errors.brokerage} hint="e.g. 1 month rent">
            <Input id="brokerage" name="brokerage" defaultValue={values.brokerage} maxLength={120} />
          </Field>
        </CardContent>
      </Card>

      {/* ---------------------------------------------------------------- */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Location</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field
              label="City"
              name="cityName"
              errors={errors.cityName}
              hint="Type any city — it is created if it is new"
            >
              <Input
                id="cityName"
                name="cityName"
                list="city-options"
                value={cityName}
                onChange={(e) => setCityName(e.target.value)}
                maxLength={80}
                autoComplete="off"
                required
              />
              <datalist id="city-options">
                {cities.map((city) => (
                  <option key={city.id} value={city.name} />
                ))}
              </datalist>
            </Field>

            <Field
              label="State"
              name="state"
              errors={errors.state}
              hint={matchedCity ? `Already set to ${matchedCity.state}` : "Needed for a new city"}
            >
              <Input
                id="state"
                name="state"
                list="state-options"
                defaultValue={values.state}
                key={matchedCity?.state ?? "new"}
                placeholder={matchedCity?.state ?? ""}
                maxLength={80}
                autoComplete="off"
              />
              <datalist id="state-options">
                {states.map((state) => (
                  <option key={state} value={state} />
                ))}
              </datalist>
            </Field>

            <Field
              label="Locality / sector"
              name="localityName"
              errors={errors.localityName}
              hint="e.g. Sector 63"
            >
              <Input
                id="localityName"
                name="localityName"
                list="locality-options"
                defaultValue={values.localityName}
                maxLength={80}
                autoComplete="off"
                required
              />
              <datalist id="locality-options">
                {localitySuggestions.map((locality) => (
                  <option key={locality.id} value={locality.name} />
                ))}
              </datalist>
            </Field>
          </div>
          <Field
            label="Full address"
            name="address"
            errors={errors.address}
            hint="Not shown publicly — used for the map pin and site visits"
          >
            <Input id="address" name="address" defaultValue={values.address} maxLength={400} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Latitude" name="lat" errors={errors.lat} hint="From a Google Maps pin">
              <Input id="lat" name="lat" type="number" step="any" defaultValue={values.lat} />
            </Field>
            <Field label="Longitude" name="lng" errors={errors.lng}>
              <Input id="lng" name="lng" type="number" step="any" defaultValue={values.lng} />
            </Field>
          </div>
        </CardContent>
      </Card>

      {/* ---------------------------------------------------------------- */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Amenities</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {amenityGroups.map(([category, items]) => (
            <div key={category}>
              <p className="mb-2 text-xs font-medium tracking-wide uppercase">{category}</p>
              <div className="grid gap-2 sm:grid-cols-3">
                {items.map((amenity) => (
                  <Tick
                    key={amenity.id}
                    name="amenityIds"
                    value={String(amenity.id)}
                    defaultChecked={values.amenityIds.includes(amenity.id)}
                  >
                    {amenity.name}
                  </Tick>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* ---------------------------------------------------------------- */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Photos &amp; video</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground text-sm">
            Upload photos and an optional walkthrough video. The first photo is the cover shown on
            listing cards. Files are stored on Cloudinary.
          </p>

          {media.map((item) => (
            <input key={item.url} type="hidden" name="media" value={JSON.stringify(item)} />
          ))}

          {media.length > 0 && (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {media.map((item) => (
                <div
                  key={item.url}
                  className="group bg-muted relative aspect-[4/3] overflow-hidden rounded-md border"
                >
                  {item.type === "video" ? (
                    <video
                      src={item.url}
                      muted
                      playsInline
                      preload="metadata"
                      className="size-full object-cover"
                    />
                  ) : (
                    <Image src={item.url} alt="" fill sizes="20vw" className="object-cover" unoptimized />
                  )}
                  {item.url === coverUrl && (
                    <Badge className="absolute top-1 left-1 text-[10px]">Cover</Badge>
                  )}
                  {item.type === "video" && (
                    <Badge
                      variant="secondary"
                      className="absolute bottom-1 left-1 gap-1 text-[10px]"
                    >
                      <Film size={10} /> Video
                    </Badge>
                  )}
                  <button
                    type="button"
                    onClick={() => setMedia(media.filter((m) => m.url !== item.url))}
                    aria-label="Remove file"
                    className="bg-background/90 absolute top-1 right-1 rounded p-1 opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <MediaUploader onUploaded={addMedia} />

          {errors.media?.map((error) => (
            <p key={error} className="text-destructive text-xs">
              {error}
            </p>
          ))}
        </CardContent>
      </Card>

      {/* ---------------------------------------------------------------- */}
      <Card>
        <CardContent className="flex flex-wrap items-center gap-6">
          <Tick name="isPublished" value="true" defaultChecked={values.isPublished}>
            Publish to the site
          </Tick>
          <Tick name="isFeatured" value="true" defaultChecked={values.isFeatured}>
            Feature on the home page
          </Tick>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/admin/properties" className={buttonVariants({ variant: "ghost" })}>
              Cancel
            </Link>
            <SubmitButton isEdit={Boolean(initial.id)} />
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
