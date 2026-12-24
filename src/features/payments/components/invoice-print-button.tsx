"use client";

import { Printer } from "lucide-react";

import { Button } from "@/components/ui/button";

export interface InvoicePrintButtonProps {
  disabled?: boolean;
  className?: string;
}

export function InvoicePrintButton({
  disabled = false,
  className,
}: InvoicePrintButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={disabled}
      onClick={() => {
        if (typeof window !== "undefined") {
          window.print();
        }
      }}
      aria-label="Print consultation invoice"
      className={className ? `gap-1.5 ${className}` : "gap-1.5"}
    >
      <Printer className="size-4" aria-hidden="true" />
      <span>Print</span>
    </Button>
  );
}
