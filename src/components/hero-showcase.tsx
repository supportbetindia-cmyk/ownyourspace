"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Award } from "lucide-react";
import {
  domAnimation,
  LazyMotion,
  m,
  MotionConfig,
  useAnimationControls,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";

import { CountUp } from "./count-up";
import { TypingWordmark } from "./typing-wordmark";
import styles from "./hero-showcase.module.css";

type Stat = { value?: string; label: string; sub: string };

const MotionLink = m.create(Link);
const entrance: Variants = {
  rest: { opacity: 1, y: 0 },
  enter: (delay: number = 0) => ({
    opacity: [0, 1],
    y: [24, 0],
    transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

/** Both photo layers share one transform so the masked building never separates. */
export function HeroShowcase({
  image,
  stats,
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
  const entranceControls = useAnimationControls();
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.025, 1.09]);
  const imageTransform = useMotionTemplate`translate3d(0, calc(${scrollYProgress} * var(--hero-travel)), 0) scale(${imageScale})`;
  const wordmarkY = useTransform(scrollYProgress, [0, 1], ["0%", "45%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "6%"]);
  const motionEnabled = reduceMotion === false;

  useEffect(() => {
    // Keep SSR/no-JS content visible; only start the entrance after hydration.
    if (motionEnabled) {
      void entranceControls.start("enter");
    } else {
      entranceControls.set("rest");
    }
    return () => entranceControls.stop();
  }, [entranceControls, motionEnabled]);

  // Feather the front copy in across the building's left edge (~50% of width).
  const buildingMask =
    "linear-gradient(90deg, transparent 0%, transparent 43%, #000 57%, #000 100%)";

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <m.section
          ref={heroRef}
          aria-label="Office spaces in Noida"
          initial="rest"
          animate={entranceControls}
          className={`${styles.hero} relative isolate flex min-h-[720px] flex-col overflow-hidden bg-[#0a0a0a] text-white lg:min-h-[calc(100svh-4rem)]`}
        >
          {/* Overscan covers the edges throughout the scroll-linked camera move. */}
          <m.div
            aria-hidden="true"
            className={`${styles.imageLayer} -z-20`}
            style={{ transform: imageTransform }}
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
          </m.div>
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
          <m.div
            aria-hidden="true"
            className="font-display pointer-events-none absolute inset-x-0 top-[11%] -z-10 flex justify-center px-4 text-[24vw] leading-none tracking-[-0.02em] opacity-45 lg:justify-start lg:pl-[6%] lg:text-[15vw]"
            style={{ y: wordmarkY }}
          >
            <TypingWordmark text={wordmark} />
          </m.div>

          {/* Front copy of the photo, masked to the building side, over the word. */}
          <m.div
            aria-hidden="true"
            className={`${styles.imageLayer} -z-[5]`}
            style={{
              transform: imageTransform,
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
          </m.div>

          {/* ---------------------------------------------------------- content */}
          <div className="relative z-20 flex flex-1 items-center">
            <m.div
              className="mx-auto w-full max-w-[1240px] px-5 py-20 sm:px-8"
              style={{ y: contentY }}
            >
              <div className="max-w-xl">
                <m.div variants={entrance} custom={0.08} className="flex items-center gap-3">
                  <span className="h-px w-10 bg-[#ff6b1a]" aria-hidden="true" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#ff6b1a]">
                    {tagline}
                  </p>
                </m.div>
                <m.h1
                  variants={entrance}
                  custom={0.18}
                  className="font-display mt-4 text-4xl uppercase leading-[0.92] tracking-tight [text-shadow:0_2px_24px_rgba(0,0,0,0.7)] sm:text-5xl lg:text-6xl"
                >
                  Office space for rent
                  <br />
                  in Noida, <span className="text-[#ff6b1a]">made easier</span>
                </m.h1>
                <m.p
                  variants={entrance}
                  custom={0.3}
                  className="mt-6 max-w-lg text-[15px] leading-relaxed text-white/75 [text-shadow:0_1px_12px_rgba(0,0,0,0.85)]"
                >
                  Finding the right office shouldn&apos;t mean endless listings. OwnYourSpace brings
                  Noida&apos;s office spaces together in one place — search by location, budget, carpet
                  area, furnishing and amenities.
                </m.p>
                <m.div
                  variants={entrance}
                  custom={0.42}
                  className="mt-8 flex flex-wrap items-center gap-4"
                >
                  <MotionLink
                    href={browseHref}
                    tabIndex={0}
                    whileHover={motionEnabled ? { y: -3, scale: 1.025 } : undefined}
                    whileTap={motionEnabled ? { scale: 0.97 } : undefined}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    className={`${styles.cta} inline-flex items-center gap-2.5 rounded-sm bg-[#ff6b1a] px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#e85d10]`}
                  >
                    Find an Office <ArrowRight className="size-4" aria-hidden="true" />
                  </MotionLink>
                  <MotionLink
                    href="/properties"
                    tabIndex={0}
                    whileHover={motionEnabled ? { y: -3 } : undefined}
                    whileTap={motionEnabled ? { scale: 0.97 } : undefined}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    className={`${styles.cta} inline-flex items-center gap-2.5 rounded-sm border border-white/25 bg-white/10 px-7 py-4 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20`}
                  >
                    View Office Spaces
                  </MotionLink>
                </m.div>
              </div>
            </m.div>

            <MotionLink
              variants={entrance}
              custom={0.56}
              href={browseHref}
              whileHover={motionEnabled ? { x: 4 } : undefined}
              className={`${styles.cta} group absolute right-8 top-[58%] hidden -translate-y-1/2 items-center gap-3 lg:flex`}
            >
              <span className="grid size-14 place-items-center rounded-full border border-[#ff6b1a] bg-black/30 text-[#ff6b1a] backdrop-blur transition-colors group-hover:bg-[#ff6b1a] group-hover:text-white">
                <ArrowUpRight className="size-5" aria-hidden="true" />
              </span>
              <span className="text-xs leading-tight text-white/85 [text-shadow:0_1px_10px_rgba(0,0,0,0.95)]">
                Explore the spaces
                <br />
                <span className="text-white/50">Find your next address</span>
              </span>
            </MotionLink>

            {/* Scroll cue. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 lg:block"
            >
              <m.span
                className="block h-10 w-px origin-top bg-gradient-to-b from-[#ff6b1a] to-transparent"
                initial={{ scaleY: 1, opacity: 1 }}
                animate={motionEnabled ? { scaleY: [0.5, 1, 0.5], opacity: [0.4, 1, 0.4] } : { scaleY: 1, opacity: 1 }}
                transition={{ duration: 1.8, ease: "easeInOut", repeat: motionEnabled ? 2 : 0 }}
              />
            </div>
          </div>

          {/* -------------------------------------------------------- stat rail */}
            
        </m.section>
      </MotionConfig>
    </LazyMotion>
  );
}
