"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { TypingWordmark } from "./typing-wordmark";
import styles from "./hero-showcase.module.css";

type Stat = { value?: string; label: string; sub: string };

// Scroll-linked transforms read a single `--hero-p` (0→1) the effect below sets.
const imageParallax =
  "translate3d(0, calc(var(--hero-p, 0) * var(--hero-travel)), 0) scale(calc(1.025 + var(--hero-p, 0) * 0.065))";
const wordmarkParallax = "translateY(calc(var(--hero-p, 0) * 45%))";
const contentParallax = "translateY(calc(var(--hero-p, 0) * 6%))";

/** Both photo layers share one transform so the masked building never separates. */
export function HeroShowcase({
  image,
  browseHref = "#listings",
  wordmark = "OWNSPACE",
  tagline = "Office space for rent · Noida",
}: {
  image: string;
  stats: Stat[];
  browseHref?: string;
  wordmark?: string;
  tagline?: string;
}) {
  const heroRef = useRef<HTMLElement>(null);

  // Scroll parallax: one passive, rAF-throttled listener writes `--hero-p`.
  // (This is what framer-motion's useScroll did internally — minus the bundle.)
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const update = () => {
      const r = el.getBoundingClientRect();
      const p = Math.min(Math.max(-r.top / r.height, 0), 1);
      el.style.setProperty("--hero-p", String(p));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Feather the front copy in across the building's left edge (~50% of width).
  const buildingMask =
    "linear-gradient(90deg, transparent 0%, transparent 43%, #000 57%, #000 100%)";

  return (
    <section
      ref={heroRef}
      aria-label="Office spaces in Noida"
      className={`${styles.hero} relative isolate flex min-h-[720px] flex-col overflow-hidden bg-[#0a0a0a] text-white lg:min-h-[calc(100svh-4rem)]`}
    >
      {/* Overscan covers the edges throughout the scroll-linked camera move. */}
      <div
        aria-hidden="true"
        className={`${styles.imageLayer} -z-20`}
        style={{ transform: imageParallax }}
      >
        <Image
          src={image}
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover object-right"
          unoptimized
        />
      </div>
      {/* Readability scrims — behind the wordmark, so the copy stays legible. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(90deg,#0a0a0a_0%,rgba(10,10,10,0.82)_26%,rgba(10,10,10,0.25)_52%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(0deg,#0a0a0a_0%,rgba(10,10,10,0.5)_16%,transparent_44%)]"
      />

      {/* Giant wordmark, typing into the empty space — behind the building. */}
      <div
        aria-hidden="true"
        className="font-display pointer-events-none absolute inset-x-0 top-[11%] -z-10 flex justify-center px-4 text-[24vw] leading-none tracking-[-0.02em] opacity-45 lg:justify-start lg:pl-[6%] lg:text-[15vw]"
        style={{ transform: wordmarkParallax }}
      >
        <TypingWordmark text={wordmark} />
      </div>

      {/* Front copy of the photo, masked to the building side, over the word. */}
      <div
        aria-hidden="true"
        className={`${styles.imageLayer} -z-[5]`}
        style={{
          transform: imageParallax,
          maskImage: buildingMask,
          WebkitMaskImage: buildingMask,
        }}
      >
        <Image
          src={image}
          alt=""
          fill
          loading="eager"
          sizes="100vw"
          className="object-cover object-right"
          unoptimized
        />
      </div>

      {/* ---------------------------------------------------------- content */}
      <div className="relative z-20 flex flex-1 items-center">
        <div
          className="mx-auto w-full max-w-[1240px] px-5 py-20 sm:px-8"
          style={{ transform: contentParallax }}
        >
          <div className="max-w-xl">
            <div className={`${styles.item} flex items-center gap-3`} style={{ animationDelay: "0.08s" }}>
              <span className="h-px w-10 bg-[#ff6b1a]" aria-hidden="true" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#ff6b1a]">
                {tagline}
              </p>
            </div>
            <h1
              className={`${styles.item} font-display mt-4 text-4xl uppercase leading-[0.92] tracking-tight [text-shadow:0_2px_24px_rgba(0,0,0,0.7)] sm:text-5xl lg:text-6xl`}
              style={{ animationDelay: "0.18s" }}
            >
              Office space for rent
              <br />
              in Noida, <span className="text-[#ff6b1a]">made easier</span>
            </h1>
            <p
              className={`${styles.item} mt-6 max-w-lg text-[15px] leading-relaxed text-white/75 [text-shadow:0_1px_12px_rgba(0,0,0,0.85)]`}
              style={{ animationDelay: "0.3s" }}
            >
              Finding the right office shouldn&apos;t mean endless listings. OwnYourSpace brings
              Noida&apos;s office spaces together in one place — search by location, budget, carpet
              area, furnishing and amenities.
            </p>
            <div
              className={`${styles.item} mt-8 flex items-center gap-3 sm:gap-4`}
              style={{ animationDelay: "0.42s" }}
            >
              <Link
                href={browseHref}
                className={`${styles.cta} inline-flex items-center gap-2 whitespace-nowrap rounded-sm bg-[#ff6b1a] px-3 py-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-[#e85d10] active:scale-95 motion-reduce:transform-none sm:gap-2.5 sm:px-7`}
              >
                Find an Office <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/properties"
                className={`${styles.cta} inline-flex items-center gap-2 whitespace-nowrap rounded-sm border border-white/25 bg-white/10 px-3 py-4 text-sm font-semibold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/20 active:scale-95 motion-reduce:transform-none sm:gap-2.5 sm:px-7`}
              >
                View Office Spaces
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute right-8 top-[58%] hidden -translate-y-1/2 lg:block">
          <Link
            href={browseHref}
            className={`${styles.item} ${styles.cta} group flex items-center gap-3 transition-transform hover:translate-x-1 motion-reduce:transform-none`}
            style={{ animationDelay: "0.56s" }}
          >
            <span className="grid size-14 place-items-center rounded-full border border-[#ff6b1a] bg-black/30 text-[#ff6b1a] backdrop-blur transition-colors group-hover:bg-[#ff6b1a] group-hover:text-white">
              <ArrowUpRight className="size-5" aria-hidden="true" />
            </span>
            <span className="text-xs leading-tight text-white/85 [text-shadow:0_1px_10px_rgba(0,0,0,0.95)]">
              Explore the spaces
              <br />
              <span className="text-white/50">Find your next address</span>
            </span>
          </Link>
        </div>

        {/* Scroll cue. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 lg:block"
        >
          <span
            className={`${styles.cue} block h-10 w-px bg-gradient-to-b from-[#ff6b1a] to-transparent`}
          />
        </div>
      </div>
    </section>
  );
}
