"use client";

import { CheckCircle2, Circle } from "lucide-react";

import { evaluatePasswordRequirements } from "@/features/auth/schemas/auth.schema";
import { cn } from "@/lib/utils";

export interface PasswordRequirementsProps {
  password: string;
  showValidationErrors?: boolean;
  id?: string;
  className?: string;
}

export function PasswordRequirements({
  password,
  showValidationErrors = false,
  id,
  className,
}: PasswordRequirementsProps) {
  const status = evaluatePasswordRequirements(password);

  const items = [
    {
      key: "minLength",
      label: "At least 6 characters",
      met: status.minLength,
    },
    {
      key: "hasUppercase",
      label: "At least 1 uppercase letter",
      met: status.hasUppercase,
    },
    {
      key: "hasLowercase",
      label: "At least 1 lowercase letter",
      met: status.hasLowercase,
    },
  ] as const;

  return (
    <ul
      id={id}
      aria-label="Password requirements"
      className={cn(
        "space-y-1.5 rounded-xl border border-border/80 bg-muted/40 px-3.5 py-2.5 text-xs",
        className
      )}
    >
      {items.map((item) => {
        const isInvalid = !item.met && showValidationErrors;

        return (
          <li
            key={item.key}
            className={cn(
              "flex items-center gap-2 transition-colors duration-150",
              item.met
                ? "font-medium text-success"
                : isInvalid
                  ? "text-destructive"
                  : "text-muted-foreground"
            )}
          >
            {item.met ? (
              <CheckCircle2
                className="size-3.5 shrink-0 text-success"
                aria-hidden="true"
              />
            ) : (
              <Circle
                className={cn(
                  "size-3.5 shrink-0",
                  isInvalid ? "text-destructive" : "text-muted-foreground/70"
                )}
                aria-hidden="true"
              />
            )}
            <span>{item.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
