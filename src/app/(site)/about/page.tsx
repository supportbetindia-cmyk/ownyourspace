import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "About OwnYourSpace | Find Office Space in Noida",
  description:
    "Get to know OwnYourSpace, a platform helping you find office space for rent in Noida by location, budget, carpet area and workspace requirements.",
};

const WHAT_WE_DO = [
  {
    title: "Find Your Preferred Location",
    text: "Explore available office spaces across Noida based on where you want your business to operate.",
  },
  {
    title: "Make Your Requirements Count",
    text: "Narrow your options by rental budget, carpet area, furnishing and amenities.",
  },
  {
    title: "See Beyond the Photos",
    text: "Check property details, workspace features and rental information before making an enquiry.",
  },
];

const APPROACH = [
  {
    title: "Your Requirements Come First",
    text: "Start with the location, budget and amount of space you need instead of browsing properties that don't match.",
  },
  {
    title: "Details That Help You Decide",
    text: "Understand what each office offers, from carpet area and furnishing to available facilities and rental terms.",
  },
  {
    title: "A Team You Can Reach",
    text: "When a property catches your attention, share your enquiry with the OwnYourSpace team for further assistance.",
  },
];

const STEPS = [
  {
    title: "Tell Us What Matters",
    text: "Begin with your preferred location, monthly budget and space requirements.",
  },
  {
    title: "Find Your Options",
    text: "Browse available office spaces in Noida that match your search.",
  },
  {
    title: "Take a Closer Look",
    text: "Review property details, furnishing, facilities, availability and rental information.",
  },
  {
    title: "Make Your Enquiry",
    text: "Interested in a property? Send your enquiry and connect with the OwnYourSpace team.",
  },
];

const FAQS = [
  {
    q: "What is OwnYourSpace?",
    a: "OwnYourSpace is a platform for finding office space for rent in Noida. It helps users search for available offices based on location, budget, carpet area, furnishing and other requirements.",
  },
  {
    q: "What does OwnYourSpace do?",
    a: "OwnYourSpace brings office listings and their property information together, allowing users to search, review details and submit enquiries about offices they're interested in.",
  },
  {
    q: "Does OwnYourSpace only focus on Noida?",
    a: "The current website focuses on office spaces for rent in Noida, Uttar Pradesh.",
  },
  {
    q: "Can OwnYourSpace help me find a furnished office?",
    a: "You can use the furnishing filter to search for available furnished, semi-furnished or unfurnished office spaces.",
  },
  {
    q: "What information can I check before enquiring?",
    a: "Depending on the listing, you can review rent, carpet area, furnishing, floor, availability, amenities, workspace features and rental terms.",
  },
  {
    q: "How do I contact OwnYourSpace?",
    a: "You can submit an enquiry through the website with your contact details and requirements. The OwnYourSpace team will follow up.",
  },
];

const heading = "font-display text-4xl uppercase leading-[0.95] tracking-tight sm:text-5xl lg:text-6xl";

export default function AboutPage() {
  return (
    <main className="dark grain bg-background text-foreground">
      
      {/* 1. HERO */}
      <section className="border-b border-white/10 bg-white/[0.02]">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
          <span className="micro text-primary">About OwnYourSpace</span>
          <h1 className="font-display mt-4 max-w-[16ch] text-4xl uppercase leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
            The Right Space Changes How You Work.
          </h1>
          <div className="mt-6 max-w-[80ch] space-y-4 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            <p>
              Finding an office is more than choosing a location or comparing monthly rents. It&apos;s
              about finding a place that works for your business and the people behind it.
            </p>
            <p>
              At OwnYourSpace, we make it easier to find office space for rent in Noida by bringing the
              information you need into one place.
            </p>
          </div>
          <Link href="/properties" className={buttonVariants({ className: "mt-7 h-11 gap-2 px-6" })}>
            Explore Office Spaces <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 2. WHO WE ARE */}
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
          <Reveal className="max-w-[86ch]">
            <h2 className={heading}>Your Space. Your Way of Working.</h2>
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              <p>
                Every office search begins with a different requirement. Some businesses need more
                room. Others are looking for a convenient location, a furnished setup or a space that
                fits a specific budget.
              </p>
              <p>
                OwnYourSpace is a platform focused on helping you find office spaces in Noida without
                making the process unnecessarily complicated. From your first search to your property
                enquiry, we help you move forward with the information you need.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. WHAT WE DO */}
      <section className="border-b border-white/10 bg-white/[0.015]">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
          <Reveal className="max-w-[86ch]">
            <span className="micro text-primary">(01) — What we do</span>
            <h2 className={`${heading} mt-3`}>Less Searching. More Findings.</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              You shouldn&apos;t have to open countless listings just to figure out which offices meet
              your basic requirements. OwnYourSpace helps you bring your search down to what matters.
            </p>
          </Reveal>
          <Reveal stagger className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-3">
            {WHAT_WE_DO.map(({ title, text }, i) => (
              <div key={title} className="bg-[#0e0e0e] p-7 sm:p-8">
                <span className="font-display text-3xl text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display mt-5 text-xl uppercase tracking-tight">{title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 4. OUR APPROACH */}
      <section className="border-b border-white/10">
        <div className="mx-auto grid max-w-[1240px] gap-x-14 gap-y-8 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_1fr] lg:py-20">
          <Reveal>
            <span className="micro text-primary">(02) — Our approach</span>
            <h2 className={`${heading} mt-3`}>An Office Search That Starts With You</h2>
            <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-muted-foreground">
              An office might look perfect in photographs and still not meet your everyday
              requirements. That&apos;s why we focus on helping you understand the details before
              taking the next step.
            </p>
          </Reveal>
          <Reveal stagger>
            {APPROACH.map(({ title, text }, i) => (
              <div
                key={title}
                className="grid grid-cols-[3.5rem_1fr] items-baseline gap-x-4 border-t border-white/10 py-6 last:border-b"
              >
                <span className="font-display text-xl text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section className="border-b border-white/10 bg-white/[0.015]">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
          <Reveal className="max-w-[86ch]">
            <span className="micro text-primary">(03) — How it works</span>
            <h2 className={`${heading} mt-3`}>From What You Need to What You Find</h2>
          </Reveal>
          <Reveal stagger className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ title, text }, i) => (
              <div key={title} className="bg-[#0e0e0e] p-7">
                <span className="font-display text-5xl leading-none text-white/12">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display mt-6 text-lg uppercase tracking-tight">{title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 6. FOR EVERY BUSINESS */}
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-[900px] px-5 py-14 text-center sm:px-8 lg:py-20">
          <Reveal>
            <span className="micro text-primary">(04) — For every business</span>
            <h2 className={`${heading} mx-auto mt-3`}>Different Businesses. Different Spaces.</h2>
            <div className="mx-auto mt-5 max-w-[74ch] space-y-4 text-[15px] leading-relaxed text-muted-foreground">
              <p>
                A small team might need a compact workspace. A growing business may need more
                workstations, private cabins or a conference room. Others might simply want an office
                in a more convenient location. There&apos;s no single definition of the right office.
              </p>
              <p>
                OwnYourSpace helps you search according to your own requirements, whether you&apos;re
                setting up a new workplace, relocating or looking for a space that better suits your
                business.
              </p>
            </div>
            <div className="mx-auto mt-10 max-w-[52ch] border-t border-white/10 pt-8">
              <h3 className="font-display text-2xl uppercase tracking-tight">
                One City. Different Businesses. Countless Ways to Work.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Find a space that makes sense for yours.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. LOOKING FOR OFFICE SPACE */}
      <section className="border-b border-white/10 bg-white/[0.015]">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-8 px-5 py-14 sm:px-8 lg:py-20">
          <Reveal className="max-w-[60ch]">
            <span className="micro text-primary">(05) — Looking for office space in Noida?</span>
            <h2 className={`${heading} mt-3`}>Your Next Office Could Be Closer Than You Think</h2>
            <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground">
              Looking for commercial office space in Noida? Whether your priority is a furnished
              office, a particular carpet area or a monthly rental budget, you can explore available
              properties and focus on the options that match your requirements.
            </p>
          </Reveal>
          <Reveal>
            <Link href="/properties" className={buttonVariants({ className: "h-12 gap-2 px-7" })}>
              View Office Spaces <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 8. QUICK ASSISTANCE */}
      <section className="border-b border-white/10">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-8 px-5 py-14 sm:px-8 lg:py-20">
          <Reveal className="max-w-[60ch]">
            <span className="micro text-primary">(06) — Quick assistance</span>
            <h2 className={`${heading} mt-3`}>Know What You Need, but Haven&apos;t Found It Yet?</h2>
            <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground">
              Sometimes you know exactly what you&apos;re looking for, but finding the right property
              takes a little more help. Share your preferred location, budget and workspace
              requirements with the OwnYourSpace team.
            </p>
          </Reveal>
          <Reveal>
            <Link
              href="/#contact"
              className={buttonVariants({ variant: "outline", className: "h-12 gap-2 px-7" })}
            >
              Share Your Requirement <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 9. FAQ */}
      <section className="border-b border-white/10 bg-white/[0.015]">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:py-20">
          <Reveal>
            <span className="micro text-primary">FAQ</span>
            <h2 className={`${heading} mt-3`}>Frequently Asked Questions</h2>
          </Reveal>
          <Reveal>
            <Accordion className="rounded-xl border border-white/10 bg-[#0e0e0e] px-5">
              {FAQS.map((item, i) => (
                <AccordionItem key={item.q} value={`faq-${i}`}>
                  <AccordionTrigger className="py-4 text-[15px]">{item.q}</AccordionTrigger>
                  <AccordionContent className="max-w-[70ch] text-muted-foreground">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>

      {/* 10. FINAL CTA */}
      <section
        className="bg-cover bg-center"
        style={{ backgroundImage: "linear-gradient(#0a0a0af2,#0a0a0af2), url(/hero-building.webp)" }}
      >
        <div className="mx-auto max-w-[1000px] px-5 py-20 text-center sm:px-8">
          <Reveal>
            <h2 className="font-display text-4xl uppercase leading-[0.95] tracking-tight sm:text-5xl lg:text-6xl">
              A New Office Starts With a Search.
            </h2>
            <p className="mx-auto mt-5 max-w-[70ch] text-[15px] leading-relaxed text-white/70">
              Whatever your next workspace needs to look like, start with the requirements that matter
              to you. Explore office spaces for rent in Noida with OwnYourSpace.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/properties" className={buttonVariants({ className: "h-12 gap-2 px-7" })}>
                Find Your Office <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/#contact"
                className={buttonVariants({
                  variant: "outline",
                  className: "h-12 border-white/20 bg-transparent px-7 text-white hover:bg-white hover:text-[#0a0a0a]",
                })}
              >
                Share Your Requirement
              </Link>
            </div>
          </Reveal>
        </div>
      </section>


    </main>
  );
}
