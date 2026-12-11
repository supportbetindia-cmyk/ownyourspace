"use client";

import { useEffect, useState } from "react";

/**
 * Types the wordmark out on mount, one letter at a time, with a blinking caret
 * once it lands. Width is reserved by an invisible copy so the layout never
 * jumps, and reduced-motion users get the finished word immediately.
 */
export function TypingWordmark({ text, startDelay = 400, speed = 150 }: {
  text: string;
  startDelay?: number;
  speed?: number;
}) {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let i = 0;
    let interval: number;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      // Defer past the effect body so React doesn't flag a cascading render.
      const skip = window.setTimeout(() => {
        setCount(text.length);
        setDone(true);
      }, 0);
      return () => window.clearTimeout(skip);
    }

    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        i += 1;
        setCount(i);
        if (i >= text.length) {
          window.clearInterval(interval);
          setDone(true);
        }
      }, speed);
    }, startDelay);

    return () => {
      window.clearTimeout(start);
      window.clearInterval(interval);
    };
  }, [text, startDelay, speed]);

  return (
    <span className="relative inline-block" role="img" aria-label={text}>
      {/* Reserves the full width so typing never shifts the layout. */}
      <span aria-hidden="true" className="invisible">
        {text}
      </span>
      <span aria-hidden="true" className="absolute inset-0 whitespace-nowrap text-left">
        <span className="bg-[linear-gradient(180deg,#f1f1f1_0%,#a9a9a9_46%,#3d3d3d_100%)] bg-clip-text text-transparent">
          {text.slice(0, count)}
        </span>
        <span
          className={`ml-[0.04em] inline-block h-[0.14em] w-[0.055em] translate-y-[0.06em] bg-[#ff6b1a] ${
            done ? "animate-caret" : ""
          }`}
        />
      </span>
    </span>
  );
}
