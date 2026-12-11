"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts a formatted stat up from zero on first view. Keeps any prefix (₹) and
 * thousands separators from the final string, only animating the number, so
 * "₹32" and "9,392" both animate correctly. Reduced-motion shows the value.
 */
export function CountUp({ value, duration = 1100 }: { value: string; duration?: number }) {
  const target = Number(value.replace(/[^0-9]/g, "")) || 0;
  const prefix = value.match(/^[^0-9]*/)?.[0] ?? "";
  const suffix = value.match(/[^0-9]*$/)?.[0] ?? "";
  const format = (n: number) => prefix + n.toLocaleString("en-IN") + suffix;

  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(() => format(0));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      const t = window.setTimeout(() => setDisplay(format(target)), 0);
      return () => window.clearTimeout(t);
    }

    let raf = 0;
    let start = 0;
    const run = () => {
      const tick = (t: number) => {
        if (!start) start = t;
        const p = Math.min((t - start) / duration, 1);
        // easeOutCubic
        const eased = 1 - Math.pow(1 - p, 3);
        setDisplay(format(Math.round(target * eased)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
    </span>
  );
}
