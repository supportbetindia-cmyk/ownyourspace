"use client";

import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";

/**
 * Submit button that asks before firing a destructive Server Action.
 *
 * Uses the native confirm() rather than a dialog component — it is one line,
 * it blocks properly, and it still works if the dialog JS hasn't hydrated.
 */
export function ConfirmButton({
  message,
  children,
  variant = "ghost",
  size = "sm",
  className,
}: {
  message: string;
  children: React.ReactNode;
  variant?: React.ComponentProps<typeof Button>["variant"];
  size?: React.ComponentProps<typeof Button>["size"];
  className?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      className={className}
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </Button>
  );
}
