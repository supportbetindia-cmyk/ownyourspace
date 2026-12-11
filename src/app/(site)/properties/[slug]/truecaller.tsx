"use client";

import { useActionState, useCallback, useState } from "react";
import { useFormStatus } from "react-dom";
import { BadgeCheck, Loader2, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import { submitVerifiedInquiry, type InquiryActionState } from "./actions";

const PARTNER_KEY = process.env.NEXT_PUBLIC_TRUECALLER_PARTNER_KEY;
const PARTNER_NAME = process.env.NEXT_PUBLIC_TRUECALLER_PARTNER_NAME ?? "OwnYourSpace";

type Phase = "idle" | "waiting" | "verified" | "rejected" | "unavailable" | "timeout";

function Send() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="mt-1 h-11 w-full text-sm" disabled={pending}>
      {pending ? "Sending…" : "Send my enquiry"}
    </Button>
  );
}

export function TruecallerEnquiry({
  propertyId,
  onUnavailable,
}: {
  propertyId: number;
  onUnavailable: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [name, setName] = useState<string | null>(null);
  // Rendered into the form, so it is state rather than a ref.
  const [nonce, setNonce] = useState("");
  const [state, formAction] = useActionState<InquiryActionState, FormData>(
    submitVerifiedInquiry,
    {},
  );

  /** Poll until the callback lands, the user refuses, or we give up. */
  const poll = useCallback(async (nonce: string) => {
    const deadline = Date.now() + 60_000;

    while (Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      try {
        const response = await fetch(`/api/truecaller/start?nonce=${nonce}`, {
          cache: "no-store",
        });
        if (!response.ok) continue;
        const data = (await response.json()) as { status: Phase | string; name: string | null };

        if (data.status === "verified") {
          setName(data.name);
          setPhase("verified");
          return;
        }
        if (data.status === "rejected" || data.status === "failed") {
          setPhase("rejected");
          return;
        }
      } catch {
        // Network blip — keep polling until the deadline.
      }
    }

    setPhase("timeout");
  }, []);

  const start = useCallback(async () => {
    setPhase("waiting");

    let issued: string;
    try {
      const response = await fetch("/api/truecaller/start", { method: "POST" });
      ({ nonce: issued } = (await response.json()) as { nonce: string });
    } catch {
      setPhase("unavailable");
      onUnavailable();
      return;
    }

    setNonce(issued);

    const deepLink = `truecallersdk://truesdk/web_verify?requestNonce=${issued}&partnerKey=${PARTNER_KEY}&partnerName=${encodeURIComponent(PARTNER_NAME)}&lang=en`;

    // Truecaller's documented presence check: if the custom scheme has no
    // handler the window stays on about:blank, which means the app isn't
    // installed (or this isn't Android) and we fall back to the normal form.
    const opened = window.open(deepLink, "_self");
    setTimeout(() => {
      if (opened && opened.location.href === "about:blank") {
        setPhase("unavailable");
        onUnavailable();
      } else {
        void poll(issued);
      }
    }, 600);
  }, [onUnavailable, poll]);

  if (!PARTNER_KEY) return null;

  if (state.sent) {
    return (
      <div className="grid justify-items-center gap-3 text-center">
        <BadgeCheck className="size-7 text-primary" aria-hidden="true" />
        <p className="text-base font-semibold text-foreground">
          {state.message ?? "Enquiry sent. We'll call you shortly."}
        </p>
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          Our team aims to respond within 15 minutes during working hours.
        </p>
      </div>
    );
  }

  if (phase === "verified") {
    return (
      <form action={formAction} className="grid w-full gap-4 text-left">
        <input type="hidden" name="nonce" value={nonce} />
        <input type="hidden" name="propertyId" value={propertyId} />

        <p className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
          <BadgeCheck className="size-4" aria-hidden="true" /> Verified{name ? ` as ${name}` : ""}
        </p>
        <p className="-mt-2 text-[13px] leading-relaxed text-muted-foreground">
          We have your number. Add a note if you like, then send.
        </p>

        {state.message && (
          <p className="rounded-lg bg-destructive/10 px-3 py-2.5 text-[13px] text-destructive">
            {state.message}
          </p>
        )}

        <label className="block">
          <span className="micro mb-1.5 block text-muted-foreground">
            Message <span className="normal-case opacity-70">(optional)</span>
          </span>
          <Textarea
            name="message"
            rows={3}
            maxLength={1000}
            placeholder="How many seats do you need, and from when?"
          />
        </label>

        <Send />
      </form>
    );
  }

  return (
    <div className="mb-1 grid w-full justify-items-center gap-2.5 border-b border-border pb-5">
      <Button
        type="button"
        className="h-11 w-full gap-2 bg-[#0f86ff] text-sm text-white hover:bg-[#0a6ed1]"
        onClick={start}
        disabled={phase === "waiting"}
      >
        {phase === "waiting" ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Waiting for Truecaller…
          </>
        ) : (
          <>
            <ShieldCheck className="size-4" aria-hidden="true" /> Continue with Truecaller
          </>
        )}
      </Button>

      {phase === "rejected" && (
        <p className="text-center text-[11px] leading-relaxed text-muted-foreground">No problem — use the form below instead.</p>
      )}
      {phase === "timeout" && (
        <p className="text-center text-[11px] leading-relaxed text-muted-foreground">That took too long. Try again, or use the form below.</p>
      )}
      {phase === "idle" && (
        <p className="text-center text-[11px] leading-relaxed text-muted-foreground">One tap. No password, no typing your number.</p>
      )}
    </div>
  );
}
