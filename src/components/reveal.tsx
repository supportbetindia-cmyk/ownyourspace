"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * On-scroll entrance: fades/slides its children in when they enter the
 * viewport, once. Same effect as a Framer Motion `whileInView` but with a
 * native IntersectionObserver — no dependency, and it wraps server-rendered
 * children untouched. Reduced-motion users get the content shown immediately.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  stagger = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  stagger?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      const t = window.setTimeout(() => setShown(true), 0);
      return () => window.clearTimeout(t);
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-reveal=""
      data-stagger={stagger ? "" : undefined}
      data-shown={shown ? "" : undefined}
      className={className}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
