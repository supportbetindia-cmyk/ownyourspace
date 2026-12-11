"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Play, X } from "lucide-react";

type Photo = { url: string; alt: string | null; type?: "image" | "video" };

export function Gallery({ photos, title }: { photos: Photo[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  if (!photos.length) {
    return (
      <div className="grid aspect-[16/9] place-items-center rounded-xl border border-dashed border-border bg-muted/40 text-sm text-muted-foreground">
        Photos coming soon
      </div>
    );
  }

  const step = (by: number) => setIndex((i) => (i + by + photos.length) % photos.length);
  const current = photos[index];
  const isVideo = (p: Photo) => p.type === "video";

  return (
    <>
      <div className="grid gap-3">
        <button
          type="button"
          className="relative aspect-[16/10] w-full cursor-zoom-in overflow-hidden rounded-xl border border-border bg-white/5"
          onClick={() => setOpen(true)}
          aria-label={isVideo(current) ? "Play video" : "Open full-size photo"}
        >
          {isVideo(current) ? (
            <>
              <video
                src={current.url}
                muted
                playsInline
                preload="metadata"
                className="size-full object-cover"
              />
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid size-16 place-items-center rounded-full bg-ink-900/70 text-white backdrop-blur">
                  <Play className="size-6 translate-x-0.5" aria-hidden="true" />
                </span>
              </span>
            </>
          ) : (
            <Image
              src={current.url}
              alt={current.alt ?? title}
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
              priority
              unoptimized
            />
          )}
          <span className="figure absolute right-3 bottom-3 inline-flex items-center gap-2 rounded-lg bg-ink-900/85 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
            <Expand className="size-3.5" aria-hidden="true" /> {index + 1} / {photos.length}
          </span>
        </button>

        {photos.length > 1 && (
          <div className="flex gap-2.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {photos.map((photo, i) => (
              <button
                key={photo.url}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`${isVideo(photo) ? "Video" : "Photo"} ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                className="relative aspect-[3/2] w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 border-transparent opacity-60 transition-opacity hover:opacity-100 aria-[current=true]:border-primary aria-[current=true]:opacity-100"
              >
                {isVideo(photo) ? (
                  <>
                    <video src={photo.url} muted preload="metadata" className="size-full object-cover" />
                    <span className="absolute inset-0 grid place-items-center">
                      <Play className="size-4 text-white drop-shadow" aria-hidden="true" />
                    </span>
                  </>
                ) : (
                  <Image src={photo.url} alt="" fill sizes="96px" className="object-cover" unoptimized />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/*
        Native <dialog> rather than a hand-rolled overlay: showModal() gives
        focus trapping, Escape-to-close and an inert background for free, none
        of which are worth reimplementing.
      */}
      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label={`${title} — ${index + 1} of ${photos.length}`}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          // Clicks land on the dialog itself only when they hit the backdrop.
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
      >
        <button
          type="button"
          className="absolute top-4 right-4 z-10 grid size-11 cursor-pointer place-items-center rounded-lg border border-white/15 text-white hover:bg-white/10"
          aria-label="Close"
          onClick={() => dialogRef.current?.close()}
        >
          <X className="size-5" aria-hidden="true" />
        </button>
        {photos.length > 1 && (
          <button
            type="button"
            className="absolute top-1/2 left-4 z-10 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-lg border border-white/15 text-white hover:bg-white/10"
            aria-label="Previous"
            onClick={() => step(-1)}
          >
            <ChevronLeft className="size-6" aria-hidden="true" />
          </button>
        )}
        <div className="absolute inset-x-4 top-16 bottom-16">
          {isVideo(current) ? (
            <video
              src={current.url}
              controls
              autoPlay
              playsInline
              className="size-full object-contain"
            />
          ) : (
            <Image
              src={current.url}
              alt={current.alt ?? title}
              fill
              sizes="90vw"
              className="object-contain"
              unoptimized
            />
          )}
        </div>
        {photos.length > 1 && (
          <button
            type="button"
            className="absolute top-1/2 right-4 z-10 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-lg border border-white/15 text-white hover:bg-white/10"
            aria-label="Next"
            onClick={() => step(1)}
          >
            <ChevronRight className="size-6" aria-hidden="true" />
          </button>
        )}
        <span className="figure absolute bottom-6 left-1/2 -translate-x-1/2 text-sm text-white/70">
          {index + 1} / {photos.length}
        </span>
      </dialog>
    </>
  );
}
