"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const FIELDS = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "mobile", label: "Mobile Number", type: "tel", required: true },
  { name: "email", label: "Email Address", type: "email", required: false },
  { name: "location", label: "Preferred Location", type: "text", required: false },
  { name: "budget", label: "Monthly Budget", type: "text", required: false },
  { name: "carpet", label: "Carpet Area", type: "text", required: false },
] as const;

/**
 * Home-page enquiry form. With no general-enquiry endpoint yet, it composes a
 * pre-filled email to the sales inbox — functional on day one, and a drop-in
 * swap for a POST handler later. Property-specific enquiries still use the
 * server-backed form on each listing page.
 */
export function ContactForm() {
  const [sent, setSent] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const lines = [
      ...FIELDS.map((f) => `${f.label}: ${data.get(f.name) || "—"}`),
      `Requirement: ${data.get("requirement") || "—"}`,
    ];
    const body = encodeURIComponent(lines.join("\n"));
    const subject = encodeURIComponent(`Office enquiry — ${data.get("name") || "Website"}`);
    window.location.href = `mailto:hello@ownyourspace.in?subject=${subject}&body=${body}`;
    setSent(true);
  }

  const label = "micro mb-1.5 block text-muted-foreground";

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <label key={f.name} className="block">
            <span className={label}>
              {f.label}
              {!f.required && <span className="ml-1 normal-case opacity-60">(optional)</span>}
            </span>
            <Input name={f.name} type={f.type} required={f.required} />
          </label>
        ))}
      </div>
      <label className="block">
        <span className={label}>Your Requirement</span>
        <Textarea
          name="requirement"
          rows={4}
          placeholder="Team size, timeline, must-have amenities…"
        />
      </label>
      <Button type="submit" className="mt-1 h-12 w-full gap-2 text-sm sm:w-auto sm:self-start sm:px-8">
        Send Enquiry <ArrowRight className="size-4" aria-hidden="true" />
      </Button>
      {sent && (
        <p className="text-sm text-primary">
          Opening your email app… if nothing happens, write to hello@ownyourspace.in.
        </p>
      )}
    </form>
  );
}
