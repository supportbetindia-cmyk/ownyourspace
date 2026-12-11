import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { createProperty } from "../actions";
import { emptyProperty, getFormOptions } from "../form-data";
import { PropertyForm } from "../property-form";

export const dynamic = "force-dynamic";

export default async function NewPropertyPage() {
  const options = await getFormOptions();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/properties"
          className="text-muted-foreground hover:text-foreground mb-2 inline-flex items-center gap-1 text-sm"
        >
          <ChevronLeft size={15} /> Listings
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">Add a listing</h1>
        <p className="text-muted-foreground text-sm">
          Save it as a draft and come back — it only goes live when you tick publish.
        </p>
      </div>

      <PropertyForm action={createProperty} initial={emptyProperty} {...options} />
    </div>
  );
}
