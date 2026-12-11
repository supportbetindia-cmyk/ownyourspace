import { SignIn } from "@clerk/nextjs";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function SignInPage() {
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
        <blockquote className="font-display relative max-w-lg text-4xl uppercase leading-[0.98] tracking-tight text-white">
          Space is where your <span className="text-[#ff6b1a]">business grows.</span>
        </blockquote>
        <p className="relative text-sm text-white/50">
          Commercial office leasing across Noida &middot; Sector 63
        </p>
      </section>

      {/* Auth panel — Clerk inherits the dark shadcn tokens from `.dark`. */}
      <section className="relative grid place-items-center px-5 py-16">
        <Link
          href="/"
          className="absolute left-6 top-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back home
        </Link>
        <SignIn appearance={{ variables: { colorPrimary: "#ff6b1a" } }} />
      </section>
    </main>
  );
}
