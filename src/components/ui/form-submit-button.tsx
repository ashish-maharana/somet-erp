"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

export function FormSubmitButton({
  idleLabel,
  pendingLabel,
  variant = "secondary",
  className,
  disabled
}: {
  idleLabel: string;
  pendingLabel: string;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  className?: string;
  disabled?: boolean;
}) {
  const status = useFormStatus();
  const isDisabled = Boolean(disabled || status.pending);

  return (
    <Button variant={variant} className={className} disabled={isDisabled} aria-busy={status.pending}>
      {status.pending ? pendingLabel : idleLabel}
    </Button>
  );
}
