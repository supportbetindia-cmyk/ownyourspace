"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Momentum/inertia scrolling for the whole document. Lenis eases the native
 * scroll, so window.scrollY and scroll events keep firing — the reading-progress
 * bar and reveal observers still work untouched. Disabled entirely when the OS
 * asks for reduced motion or on touch (native touch scroll already feels right).
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.09,
      wheelMultiplier: 1,
      // Leave phones/tablets on native scroll — momentum there feels wrong.
      smoothWheel: true,
    });

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // Keep same-page hash links smooth and clear of the sticky header.
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      const link = (event.target as HTMLElement | null)?.closest("a");
      const hash = link?.getAttribute("href");
      if (!hash || !hash.startsWith("#") || hash === "#") return;
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -88 });
      history.pushState(null, "", hash);
    };
    document.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, []);

  return null;
}
