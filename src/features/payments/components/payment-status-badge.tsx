import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
} from "lucide-react";

import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import type { PaymentGatewayOutcome } from "@/features/payments/types/payment.types";
import { GATEWAY_OUTCOME_LABELS } from "@/features/payments/utils/payment-format.utils";
import { cn } from "@/lib/utils";
import type { PaymentStatus } from "@/types";

export interface PaymentGatewayBadgeProps {
  outcome: PaymentGatewayOutcome;
  className?: string;
}

export function PaymentGatewayBadge({
  outcome,
  className,
}: PaymentGatewayBadgeProps) {
  const label = GATEWAY_OUTCOME_LABELS[outcome] ?? outcome;

  if (outcome === "SUCCESS") {
    return (
      <Badge
        variant="outline"
        className={cn(
          "gap-1 rounded-full border-primary/25 bg-accent/65 px-2 py-0.5 text-[11px] font-medium text-primary",
          className
        )}
      >
        <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </Badge>
    );
  }

  if (outcome === "PROCESSING") {
    return (
      <Badge
        variant="outline"
        className={cn(
          "gap-1 rounded-full border-info-border bg-info-subtle px-2 py-0.5 text-[11px] font-medium text-info",
          className
        )}
      >
        <Loader2 className="size-3 shrink-0 animate-spin" aria-hidden="true" />
        <span>{label}</span>
      </Badge>
    );
  }

  if (outcome === "FAILED") {
    return (
      <Badge
        variant="outline"
        className={cn(
          "gap-1 rounded-full border-destructive-border bg-destructive-subtle px-2 py-0.5 text-[11px] font-medium text-destructive",
          className
        )}
      >
        <XCircle className="size-3 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </Badge>
    );
  }

  if (outcome === "CANCELLED") {
    return (
      <Badge
        variant="outline"
        className={cn(
          "gap-1 rounded-full border-border bg-muted/70 px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
          className
        )}
      >
        <Ban className="size-3 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </Badge>
    );
  }

  if (outcome === "REQUIRES_RECONCILIATION") {
    return (
      <Badge
        variant="outline"
        className={cn(
          "gap-1 rounded-full border-warning-border bg-warning-subtle px-2 py-0.5 text-[11px] font-medium text-warning",
          className
        )}
      >
        <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1 rounded-full border-border bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground",
        className
      )}
    >
      <Clock className="size-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </Badge>
  );
}

export interface PaymentStatusBadgeProps {
  paymentStatus: PaymentStatus;
  gatewayStatus?: PaymentGatewayOutcome;
  showGateway?: boolean;
  className?: string;
}

export function PaymentStatusBadge({
  paymentStatus,
  gatewayStatus,
  showGateway = true,
  className,
}: PaymentStatusBadgeProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      <StatusBadge status={paymentStatus} />
      {showGateway && gatewayStatus ? (
        <PaymentGatewayBadge outcome={gatewayStatus} />
      ) : null}
    </div>
  );
}
