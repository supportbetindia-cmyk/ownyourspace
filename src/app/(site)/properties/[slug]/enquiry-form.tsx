"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, Lock, Phone } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { submitInquiry, type InquiryActionState } from "./actions";
import { TruecallerEnquiry } from "./truecaller";

const FIELD_LABEL = "micro block text-muted-foreground mb-1.5";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="mt-1 h-11 w-full gap-2 text-sm" disabled={pending}>
      {pending ? "Sending…" : "Request a callback"}
      {!pending && <Phone className="size-4" aria-hidden="true" />}
    </Button>
  );
}

export function EnquiryForm({
  propertyId,
  defaults,
}: {
  propertyId: number;
  signedIn: boolean;
  signInHref: string;
  defaults: { name: string; phone: string; email: string };
}) {
  const [state, formAction] = useActionState<InquiryActionState, FormData>(submitInquiry, {});


  if (state.sent) {
    return (
      <div className="grid justify-items-center gap-3 text-center">
        <CheckCircle2 className="size-7 text-primary" aria-hidden="true" />
        <p className="text-base font-semibold text-foreground">
          {state.message ?? "Enquiry sent. We'll call you shortly."}
        </p>
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          Our team aims to respond within 15 minutes during working hours.
        </p>
      </div>
    );
  }

  const errors = state.errors ?? {};

  return (
    <form action={formAction} className="grid gap-4">
      <input type="hidden" name="propertyId" value={propertyId} />

      <div>
        <p className="text-lg font-semibold tracking-[-0.01em] text-foreground">
          Interested in this floor?
        </p>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          Tell us when suits you and we&apos;ll arrange a visit.
        </p>
      </div>

      {state.message && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2.5 text-[13px] text-destructive">
          {state.message}
        </p>
      )}

      <label className="block">
        <span className={FIELD_LABEL}>Your name</span>
        <Input name="name" defaultValue={defaults.name} maxLength={100} required />
        {errors.name?.map((error) => (
          <em key={error} className="mt-1 block text-xs not-italic text-destructive">
            {error}
          </em>
        ))}
      </label>

      <label className="block">
        <span className={FIELD_LABEL}>Mobile number</span>
        <Input
          name="phone"
          type="tel"
          inputMode="numeric"
          defaultValue={defaults.phone}
          placeholder="10-digit mobile"
          maxLength={10}
          required
        />
        {errors.phone?.map((error) => (
          <em key={error} className="mt-1 block text-xs not-italic text-destructive">
            {error}
          </em>
        ))}
      </label>

      <label className="block">
        <span className={FIELD_LABEL}>
          Email <span className="normal-case opacity-70">(optional)</span>
        </span>
        <Input name="email" type="email" defaultValue={defaults.email} maxLength={200} />
        {errors.email?.map((error) => (
          <em key={error} className="mt-1 block text-xs not-italic text-destructive">
            {error}
          </em>
        ))}
      </label>

      <label className="block">
        <span className={FIELD_LABEL}>
          Message <span className="normal-case opacity-70">(optional)</span>
        </span>
        <Textarea
          name="message"
          rows={3}
          maxLength={1000}
          placeholder="How many seats do you need, and from when?"
        />
        {errors.message?.map((error) => (
          <em key={error} className="mt-1 block text-xs not-italic text-destructive">
            {error}
          </em>
        ))}
      </label>

      <Submit />
      <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
        By sending this you agree to be contacted about this listing.
      </p>
    </form>
  );
}
