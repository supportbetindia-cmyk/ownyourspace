"use client";

import { usePathname } from "next/navigation";

/**
 * Fades page content in on every route change. Keyed on the pathname so each
 * navigation remounts the wrapper and re-runs the CSS animation. Opacity only —
 * a transform here would reparent the pages' position:fixed bars mid-animation.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="page-fade flex min-h-full grow flex-col">
      {children}
    </div>
  );
}
