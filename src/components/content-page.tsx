import type { ReactNode } from "react";

export function ContentPage({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <main className="bg-background text-foreground">
      <section className="border-b border-border bg-white/[0.02]">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20">
          <span className="micro text-primary">{eyebrow}</span>
          <h1 className="mt-3 max-w-[18ch] text-[2.1rem] leading-[1.06] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
            {title}
          </h1>
          <p className="mt-5 max-w-[60ch] text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            {intro}
          </p>
        </div>
      </section>

      {/*
        Prose styling lives here rather than in each page so the legal pages
        stay plain markup — they get edited far more often than they get built.
      */}
      <article
        className="mx-auto max-w-[760px] px-5 py-14 sm:px-8 lg:py-20
          [&_h2]:mt-12 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_h2]:first:mt-0
          [&_li]:text-[15px] [&_li]:leading-relaxed [&_li]:text-muted-foreground
          [&_p]:text-[15px] [&_p]:leading-relaxed [&_p]:text-muted-foreground [&_p+p]:mt-4
          [&_ul]:mt-4 [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-2 [&_ul]:pl-5"
      >
        {children}
      </article>
    </main>
  );
}
