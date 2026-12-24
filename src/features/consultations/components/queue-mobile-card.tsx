"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy, Hospital, Video } from "lucide-react";
import { toast } from "sonner";

import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ROUTE_HELPERS } from "@/constants/routes";
import { AttendanceBadge } from "@/features/consultations/components/attendance-badge";
import { QueueActions } from "@/features/consultations/components/queue-actions";
import type { OperatorAppointmentQueueItem } from "@/features/consultations/types/consultation.types";
import {
  extractDhakaHHmm,
  formatHHmmRange12h,
} from "@/features/schedule/utils/schedule-date.utils";
import { cn } from "@/lib/utils";
import { getInitials } from "@/utils";

export interface QueueMobileCardProps {
  item: OperatorAppointmentQueueItem;
  canOperate: boolean;
  isNextUp?: boolean;
}

export function QueueMobileCard({
  item,
  canOperate,
  isNextUp = false,
}: QueueMobileCardProps) {
  const [copied, setCopied] = React.useState(false);
  const startHHmm = extractDhakaHHmm(item.startAt);
  const endHHmm = extractDhakaHHmm(item.endAt);
  const isInProgress = item.consultationProgress === "In-Progress";

  const handleCopyReference = async () => {
    try {
      await navigator.clipboard.writeText(item.appointmentReference);
      setCopied(true);
      toast.success("Booking reference copied.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Unable to copy reference.");
    }
  };

  return (
    <article
      className={cn(
        "space-y-3 rounded-2xl border border-border bg-card p-4 shadow-2xs",
        isInProgress && "border-info-border/70 bg-info-subtle/15",
        !isInProgress && isNextUp && "border-primary/40"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-heading text-sm font-semibold text-foreground">
          {formatHHmmRange12h(startHHmm, endHHmm)}
        </span>
        <StatusBadge status={item.appointmentStatus} />
      </div>

      <div className="flex items-center gap-3">
        <Avatar className="size-10 shrink-0 border border-border">
          {item.patient.profileImage ? (
            <AvatarImage
              src={item.patient.profileImage}
              alt={item.patient.name}
            />
          ) : null}
          <AvatarFallback className="bg-accent text-xs font-semibold text-primary">
            {getInitials(item.patient.name)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Link
              href={ROUTE_HELPERS.operatorConsultation(item.id)}
              className="truncate text-sm font-semibold text-foreground hover:text-primary"
            >
              {item.patient.name}
            </Link>
            {isNextUp ? (
              <Badge
                variant="outline"
                className="border-primary/30 bg-accent px-1.5 py-0 text-[10px] text-primary"
              >
                Next
              </Badge>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-mono text-xs text-muted-foreground">
              {item.appointmentReference}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => {
                void handleCopyReference();
              }}
              aria-label={`Copy booking reference ${item.appointmentReference}`}
              className="size-5 text-muted-foreground"
            >
              {copied ? (
                <Check className="size-3 text-success" aria-hidden="true" />
              ) : (
                <Copy className="size-3" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-2 rounded-xl bg-muted/35 p-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground">Consultation Type</span>
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            {item.consultationMode === "Online" ? (
              <Video className="size-3.5 text-primary" aria-hidden="true" />
            ) : (
              <Hospital className="size-3.5 text-primary" aria-hidden="true" />
            )}
            <span>{item.consultationMode}</span>
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground">Attendance</span>
          <AttendanceBadge attendance={item.attendance} />
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground">Progress</span>
          <StatusBadge status={item.consultationProgress} />
        </div>
      </div>

      <Separator />

      <div className="flex items-center justify-end">
        <QueueActions item={item} canOperate={canOperate} compact />
      </div>
    </article>
  );
}
