import { CreditCard, Info, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { PAYMENT_PROVIDER_DISPLAY } from "@/constants/payments";
import { publicEnv } from "@/lib/env";

export function PaymentMethod() {
  const envMode = publicEnv.payment.environment;
  const display = PAYMENT_PROVIDER_DISPLAY[envMode];

  return (
    <section
      aria-label="Payment method"
      className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-base font-semibold text-foreground">
          Payment Method
        </h2>
        <Badge
          variant="outline"
          className="border-primary/30 bg-accent text-xs font-semibold text-primary"
        >
          {display.badge}
        </Badge>
      </div>

      <div className="flex items-start gap-3.5 rounded-xl border border-primary/30 bg-accent/45 p-4">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-2xs">
          <CreditCard className="size-5" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="font-heading text-sm font-semibold text-foreground sm:text-base">
            {display.name}
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {display.description}
          </p>
          <p className="flex items-center gap-1.5 pt-1 text-xs text-muted-foreground">
            <ShieldCheck
              className="size-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>
              Available cards, mobile banking, and net banking options are
              selected directly on the hosted gateway—CareSync never asks for
              card numbers, PINs, or OTPs here.
            </span>
          </p>
        </div>
      </div>

      {display.sandboxNotice ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-warning-border bg-warning-subtle/45 px-4 py-3 text-xs leading-relaxed text-foreground">
          <Info
            className="mt-0.5 size-4 shrink-0 text-warning"
            aria-hidden="true"
          />
          <p>{display.sandboxNotice}</p>
        </div>
      ) : null}
    </section>
  );
}
