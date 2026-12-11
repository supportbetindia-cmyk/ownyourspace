"use client";

import { useEffect, useState } from "react";

/**
 * Hero 2 — a faithful clone of the "DID GLOBAL CINEMA" reference for testing,
 * isolated on /hero2 so it never touches the live home page. Everything is
 * self-contained: framed nav, metallic headline, an auto-scrolling image
 * carousel and a live clock.
 */

const NAV = ["About us", "Project", "Team", "Services"];

// Reliable placeholder stills (portrait). Swap for real production frames.
const SHOTS = [
  "https://picsum.photos/seed/dgc-a/640/860",
  "https://picsum.photos/seed/dgc-b/640/860",
  "https://picsum.photos/seed/dgc-c/640/860",
  "https://picsum.photos/seed/dgc-d/640/860",
  "https://picsum.photos/seed/dgc-e/640/860",
  "https://picsum.photos/seed/dgc-f/640/860",
];

function Clock() {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const tick = () =>
      setNow(
        new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      );
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return <span className="tabular-nums">{now || "--:--:--"}</span>;
}

export default function Hero2Page() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#0a0808] text-white">
      {/* Crimson edge glows bleeding in from the sides. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-[22%] bg-[radial-gradient(120%_80%_at_0%_50%,rgba(150,10,10,0.55),transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 w-[22%] bg-[radial-gradient(120%_80%_at_100%_50%,rgba(150,10,10,0.55),transparent_70%)]"
      />
      {/* Faint dust/scratch grain for the film feel. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      {/* -------------------------------------------------------------- nav */}
      <header className="relative z-20 px-6 pt-6 sm:px-10">
        <div className="hero2-frame relative mx-auto flex max-w-[1600px] items-center justify-between gap-6 px-6 py-4">
          {/* Logo with camera-bracket corners. */}
          <a href="#" className="relative inline-flex items-center px-2 py-1 text-2xl font-extrabold tracking-tight">
            <span className="hero2-bracket" aria-hidden />
            DGC
            <span className="ml-0.5 mt-[-10px] size-1.5 rounded-full bg-[#e11212]" />
          </a>

          <nav className="hidden items-center gap-35 text-sm font-medium tracking-[0.12em] uppercase lg:flex">
            {NAV.map((item) => (
              <a
                key={item}
                href="#"
                className="text-white/80 transition-colors hover:text-white"
              >
                {item}
              </a>
            ))}
          </nav>

          <a
            href="#"
            className="group inline-flex items-center gap-2.5 text-sm font-medium tracking-[0.12em] uppercase"
          >
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#e11212] opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-[#e11212]" />
            </span>
            Get in touch
          </a>
        </div>
      </header>

      {/* --------------------------------------------------------- headline */}
      <section className="relative z-10 flex flex-1 flex-col justify-center pt-10 pb-6">
        <h1 className="hero2-title px-6 text-center text-7xl font-extrabold uppercase leading-[0.9] tracking-[-0.02em]">
          own your space 
        </h1>

        {/* Moving image carousel — a seamless marquee, paused on hover. The
            slight concave arc lives on a wrapper so the marquee's own transform
            (translateX) doesn't clobber it. */}
        <div className="group/marquee marquee-mask relative mt-8 overflow-hidden [perspective:1600px]">
          <div className="[transform:rotateX(7deg)] [transform-style:preserve-3d]">
            <div className="marquee items-end gap-4 px-2">
              {[...SHOTS, ...SHOTS].map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={src}
                  alt=""
                  className="h-[clamp(220px,34vh,420px)] w-auto shrink-0 rounded-[2px] object-cover shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)]"
                />
              ))}
            </div>
          </div>
        </div>

        <p className="mx-auto mt-10 max-w-[46ch] px-6 text-center text-sm leading-relaxed tracking-wide text-white/75 uppercase sm:text-[15px]">
          We are experts in the production of films, TV series, and commercials. We create stories
          that captivate audiences around the world.
        </p>
      </section>

      {/* ------------------------------------------------------------ footer */}
      <footer className="relative z-20 flex items-center justify-between px-8 pb-6 text-sm sm:px-14">
        <div className="flex items-center gap-4 tracking-widest">
          <button className="font-semibold text-white">EN</button>
          <button className="text-white/45 transition-colors hover:text-white">UA</button>
        </div>
        <div className="tracking-widest text-white/80">
          <Clock />
        </div>
      </footer>
    </main>
  );
}
