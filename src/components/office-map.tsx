import { MapPin } from "lucide-react";

// Sector 63 head office, with a bounding box that frames Noida + Greater Noida.
const OSM_EMBED =
  "https://www.openstreetmap.org/export/embed.html?bbox=77.29%2C28.55%2C77.45%2C28.68&layer=mapnik&marker=28.6274%2C77.3716";
const OSM_LINK = "https://www.openstreetmap.org/?mlat=28.6274&mlon=77.3716#map=13/28.6274/77.3716";

/**
 * Keyless OpenStreetMap embed. A styled, clickable placeholder sits behind the
 * iframe so the block never looks blank if a sandbox blocks third-party frames
 * (e.g. an in-app preview) — in a real browser the live map covers it.
 */
export function OfficeMap({ className = "h-[320px] lg:h-[440px]" }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <a
        href={OSM_LINK}
        target="_blank"
        rel="noreferrer noopener"
        className="absolute inset-0 grid place-items-center bg-white/[0.03] text-center"
      >
        <span>
          <MapPin className="mx-auto size-8 text-primary" aria-hidden="true" />
          <span className="mt-3 block text-sm font-semibold text-foreground">Sector 63, Noida</span>
          <span className="mt-1 block text-xs text-muted-foreground">Open the interactive map</span>
        </span>
      </a>
      <iframe
        title="Map of OwnYourSpace office coverage across Noida"
        src={OSM_EMBED}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="absolute inset-0 size-full border-0"
        allowFullScreen
      />
    </div>
  );
}
