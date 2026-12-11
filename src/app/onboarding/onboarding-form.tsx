"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { completeOnboarding, type OnboardingActionState } from "./actions";

const initialState: OnboardingActionState = {};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" className="h-11 w-full" disabled={pending}>
      {pending ? "Saving…" : "Continue"}
    </Button>
  );
}

export function OnboardingForm({
  defaultName,
  redirectUrl,
}: {
  defaultName: string;
  redirectUrl: string;
}) {
  const [state, formAction] = useActionState(completeOnboarding, initialState);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="redirectUrl" value={redirectUrl} />

      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          name="fullName"
          defaultValue={defaultName}
          autoComplete="name"
          aria-invalid={Boolean(state.errors?.fullName)}
          required
        />
        {state.errors?.fullName?.map((error) => (
          <p key={error} className="text-sm text-destructive">{error}</p>
        ))}
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Mobile number</Label>
        <div className="flex gap-2">
          <select
            id="countryCode"
            name="countryCode"
            defaultValue="+91"
            aria-label="Country code"
          className="h-10 rounded-lg border border-input bg-transparent px-3 text-sm shadow-xs"
          >
            <option value="+91">🇮🇳 +91</option>
          </select>
          <Input
            id="phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="98765 43210"
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            aria-invalid={Boolean(state.errors?.phone)}
            required
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Used to prefill property inquiries. We do not send an SMS.
        </p>
        {state.errors?.phone?.map((error) => (
          <p key={error} className="text-sm text-destructive">{error}</p>
        ))}
      </div>

      {state.message ? <p className="text-sm text-destructive">{state.message}</p> : null}
      <SubmitButton />
    </form>
  );
}
