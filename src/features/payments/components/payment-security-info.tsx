import Link from "next/link";
import { Headphones, Lock } from "lucide-react";

import { ROUTE_HELPERS } from "@/constants/routes";

export function PaymentSecurityInfo() {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-muted/25 p-4 text-xs leading-relaxed text-muted-foreground">
      <div className="flex items-start gap-2.5">
        <Lock
          className="mt-0.5 size-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        <p>
          You will be redirected to the verified SSLCommerz hosted checkout
          page. Your appointment confirms only after the CareSync server
          validates the transaction.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
        <span className="font-medium text-foreground">
          Having trouble with your payment?
        </span>
        <Link
          href={ROUTE_HELPERS.contactWithSubject("payment")}
          className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
        >
          <Headphones className="size-3.5" aria-hidden="true" />
          <span>Contact Support</span>
        </Link>
      </div>
    </div>
  );
}
