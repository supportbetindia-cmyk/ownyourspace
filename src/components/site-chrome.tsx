import Image from "next/image";
import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";
import { ArrowRight, Mail, MapPin, Menu, Phone } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

const NAV = [
  ["/properties", "Listings"],
  ["/#coverage", "Coverage"],
  ["/about", "About"],
  ["/contact", "Contact"],
] as const;

/**
 * lucide-react dropped its brand icons in v1, and three glyphs is not worth a
 * second icon dependency. Point the hrefs at OwnYourSpace's real profiles.
 */
const SOCIAL = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/",
    path: "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.86-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13Zm1.78 13.02H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z",
  },
  {
    label: "X",
    href: "https://x.com/",
    path: "M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.63 7.58H.47l8.6-9.83L0 1.15h7.59l5.25 6.93ZM17.6 20.64h2.04L6.49 3.24H4.3Z",
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/",
    path: "M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z",
  },
] as const;

function Logo({ imgClassName = "h-10" }: { imgClassName?: string }) {
  return (
    <Link href="/" aria-label="OwnYourSpace home" className="inline-flex shrink-0">
      {/* Reversed (white) logo on transparent — reads directly on the dark chrome. */}
      <Image
        src="/logo-light.webp"
        alt="OwnYourSpace — आपकी जगह आपकी ग्रोथ"
        width={1536}
        height={1024}
        priority
        className={`${imgClassName} w-auto`}
      />
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      {/* Utility strip — a broker's phone number is the most-wanted link here. */}
      <div className="hidden border-b border-border bg-white/[0.02] lg:block">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-8 py-1.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-3.5 text-primary" aria-hidden="true" />
            Sector 63, Noida &middot; Mon–Sat, 10:00–19:00
          </span>
          <span className="flex items-center gap-5">
            <a href="tel:+919876543210" className="inline-flex items-center gap-1.5 hover:text-primary">
              <Phone className="size-3.5" aria-hidden="true" /> +91 98765 43210
            </a>
            <a
              href="mailto:hello@ownyourspace.in"
              className="inline-flex items-center gap-1.5 hover:text-primary"
            >
              <Mail className="size-3.5" aria-hidden="true" /> hello@ownyourspace.in
            </a>
          </span>
        </div>
      </div>

      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-6 px-5 sm:px-8">
        <Logo />

        <nav aria-label="Main" className="mx-auto hidden items-center gap-8 lg:flex">
          {NAV.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="link-underline text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3 lg:ml-0">
          <Show when="signed-out">
            <Link href="/properties" className={buttonVariants({ className: "h-9 px-4" })}>
              Browse listings
            </Link>
          </Show>
          <Show when="signed-in">
            <UserButton />
          </Show>

          {/*
            Native <details> menu: Escape closes it, it works without
            hydration, and there is no open/closed state to keep in sync.
          */}
          <details className="lg:hidden [&[open]>summary>svg]:rotate-90">
            <summary
              aria-label="Menu"
              className="grid size-9 cursor-pointer list-none place-items-center rounded-md border border-border [&::-webkit-details-marker]:hidden"
            >
              <Menu className="size-4 transition-transform" aria-hidden="true" />
            </summary>
            <div className="absolute inset-x-0 top-full flex flex-col border-b border-border bg-background px-5 pb-4 shadow-sm sm:px-8">
              {NAV.map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="border-b border-border py-4 text-[15px] font-medium last:border-0"
                >
                  {label}
                </Link>
              ))}
              <Link href="/sign-in" className="py-4 text-[15px] font-medium text-primary">
                Sign in
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-[#0a0a0a] text-ink-300">
      <div className="mx-auto max-w-[1240px] px-5 pt-16 sm:px-8">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 pb-14 md:grid-cols-2 md:gap-12 lg:grid-cols-[1.6fr_1fr_1fr_1.4fr]">
          <div className="col-span-2 md:col-span-1">
            <Logo imgClassName="h-14" />
            <p className="mt-5 max-w-[34ch] text-sm leading-relaxed">
              Commercial office space to let across Noida and Greater Noida. Every floor on this
              site has been visited, measured and priced by our own team.
            </p>
            <div className="mt-6 flex gap-3">
              {SOCIAL.map(({ label, href, path }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="grid size-9 place-items-center rounded-md border border-white/10 text-ink-300 transition-colors hover:border-white/25 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true">
                    <path d={path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Company" className="flex flex-col gap-3 text-sm">
            <strong className="micro mb-1 text-white">Company</strong>
            <Link href="/about" className="hover:text-white">
              About us
            </Link>
            <Link href="/services" className="hover:text-white">
              Services
            </Link>
            <Link href="/contact" className="hover:text-white">
              Contact
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
          </nav>

          <nav aria-label="Listings" className="flex flex-col gap-3 text-sm">
            <strong className="micro mb-1 text-white">Listings</strong>
            <Link href="/properties" className="hover:text-white">
              All offices
            </Link>
            <Link href="/?fitout=plug_and_play#listings" className="hover:text-white">
              Plug &amp; play
            </Link>
            <Link href="/?fitout=fully_fitted#listings" className="hover:text-white">
              Fully fitted
            </Link>
            <Link href="/?fitout=bare_shell#listings" className="hover:text-white">
              Bare shell
            </Link>
          </nav>

          <div className="col-span-2 md:col-span-1">
            <strong className="micro mb-3 block text-white">Talk to us</strong>
            <p className="text-sm leading-relaxed">
              Send a brief — seats, budget and move-in date — and we will reply with a shortlist.
            </p>
            <a
              href="mailto:hello@ownyourspace.in"
              className={buttonVariants({
                variant: "outline",
                className:
                  "mt-5 h-10 w-full border-white/15 bg-transparent px-4 text-white hover:bg-white hover:text-ink-900",
              })}
            >
              hello@ownyourspace.in <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a
              href="tel:+919876543210"
              className="figure mt-4 block text-lg font-semibold text-white hover:text-ink-200"
            >
              +91 98765 43210
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-6 text-xs text-ink-400">
          <span>© {new Date().getFullYear()} OwnYourSpace. All rights reserved.</span>
          <span>Noida, Uttar Pradesh, India</span>
        </div>
      </div>
    </footer>
  );
}
