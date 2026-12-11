import { SignUp } from "@clerk/nextjs";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function SignUpPage() {
  return (
    <main className="dark grid min-h-screen bg-background text-foreground lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel — same cinematic building as the hero. */}
      <section
        className="relative hidden overflow-hidden border-r border-white/10 p-12 lg:flex lg:flex-col lg:justify-between"
        style={{
          backgroundImage:
            "linear-gradient(180deg,#0a0a0acc,#0a0a0a99 45%,#0a0a0af2), url(/hero-building.webp)",
          backgroundSize: "cover",
          backgroundPosition: "center right",
        }}
      >
        <Link href="/" className="relative flex items-center gap-2.5" aria-label="OwnYourSpace home">
          <span className="grid size-8 place-items-center rounded-md bg-[#ff6b1a] text-[11px] font-bold text-white">
            OYS
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-white">OwnYourSpace</span>
        </Link>
        <div className="relative max-w-lg">
          <p className="micro text-[#ff6b1a]">Your next move starts here</p>
          <h1 className="font-display mt-5 text-5xl uppercase leading-[0.95] tracking-tight text-white">
            Shortlist floors. Enquire faster.
          </h1>
        </div>
        <p className="relative text-sm text-white/50">Free to join &middot; no spam, ever.</p>
      </section>

      {/* Auth panel — Clerk inherits the dark shadcn tokens from `.dark`. */}
      <section className="relative grid place-items-center px-5 py-16">
        <Link
          href="/"
          className="absolute left-6 top-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back home
        </Link>
        <SignUp appearance={{ variables: { colorPrimary: "#ff6b1a" } }} />
      </section>
    </main>
  );
}
