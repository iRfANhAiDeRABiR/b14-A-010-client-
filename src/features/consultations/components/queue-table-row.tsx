"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy, Hospital, Video } from "lucide-react";
import { toast } from "sonner";

import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTE_HELPERS } from "@/constants/routes";
import { AttendanceBadge } from "@/features/consultations/components/attendance-badge";
import { QueueActions } from "@/features/consultations/components/queue-actions";
import type { OperatorAppointmentQueueItem } from "@/features/consultations/types/consultation.types";
import {
  calculateDurationMinutesFromHHmm,
  extractDhakaHHmm,
  formatDurationLabel,
  formatHHmmRange12h,
} from "@/features/schedule/utils/schedule-date.utils";
import { cn } from "@/lib/utils";
import { getInitials } from "@/utils";

export interface QueueTableRowProps {
  item: OperatorAppointmentQueueItem;
  canOperate: boolean;
  isNextUp?: boolean;
}

export function QueueTableRow({
  item,
  canOperate,
  isNextUp = false,
}: QueueTableRowProps) {
  const [copied, setCopied] = React.useState(false);

  const startHHmm = extractDhakaHHmm(item.startAt);
  const endHHmm = extractDhakaHHmm(item.endAt);
  const durationMins = calculateDurationMinutesFromHHmm(startHHmm, endHHmm);
  const isInProgress = item.consultationProgress === "In-Progress";
  const isPresentWaiting =
    item.appointmentStatus === "Confirmed" &&
    item.attendance === "Present" &&
    item.consultationProgress === "Pending";

  const handleCopyReference = async () => {
    try {
      await navigator.clipboard.writeText(item.appointmentReference);
      setCopied(true);
      toast.success("Booking reference copied.", {
        id: `copy-ref-${item.id}`,
      });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Unable to copy reference automatically.");
    }
  };

  return (
    <tr
      className={cn(
        "border-b border-border/80 transition-colors last:border-b-0 hover:bg-muted/25",
        isInProgress && "bg-info-subtle/20",
        !isInProgress && isNextUp && "bg-accent/25"
      )}
    >
      {/* Appointment Time */}
      <td className="px-4 py-3.5 align-middle whitespace-nowrap">
        <div className="space-y-0.5">
          <p className="font-heading text-sm font-semibold text-foreground">
            {formatHHmmRange12h(startHHmm, endHHmm)}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatDurationLabel(durationMins)}
          </p>
        </div>
      </td>

      {/* Patient Identity (minimized clinical surface) */}
      <td className="px-4 py-3.5 align-middle">
        <div className="flex items-center gap-3">
          <Avatar className="size-9 shrink-0 border border-border">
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

          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                href={ROUTE_HELPERS.operatorConsultation(item.id)}
                className="truncate text-sm font-semibold text-foreground hover:text-primary hover:underline"
              >
                {item.patient.name}
              </Link>
              {isInProgress ? (
                <Badge
                  variant="outline"
                  className="border-info-border bg-info-subtle px-1.5 py-0 text-[10px] text-info"
                >
                  Active
                </Badge>
              ) : isNextUp ? (
                <Badge
                  variant="outline"
                  className="border-primary/30 bg-accent px-1.5 py-0 text-[10px] text-primary"
                >
                  Next Scheduled
                </Badge>
              ) : isPresentWaiting ? (
                <Badge
                  variant="outline"
                  className="border-success-border bg-success-subtle px-1.5 py-0 text-[10px] text-success"
                >
                  Waiting
                </Badge>
              ) : null}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>{item.appointmentStatus}</span>
              <span>·</span>
              <span>{item.paymentStatus}</span>
            </div>
          </div>
        </div>
      </td>

      {/* Booking Reference */}
      <td className="px-4 py-3.5 align-middle whitespace-nowrap">
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-muted/35 px-2.5 py-1">
          <span className="font-mono text-xs font-medium text-foreground">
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
            className="size-5 text-muted-foreground hover:text-foreground"
          >
            {copied ? (
              <Check className="size-3 text-success" aria-hidden="true" />
            ) : (
              <Copy className="size-3" aria-hidden="true" />
            )}
          </Button>
        </div>
      </td>

      {/* Consultation Mode */}
      <td className="px-4 py-3.5 align-middle whitespace-nowrap">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          {item.consultationMode === "Online" ? (
            <Video className="size-3.5 text-primary" aria-hidden="true" />
          ) : (
            <Hospital className="size-3.5 text-primary" aria-hidden="true" />
          )}
          <span>{item.consultationMode}</span>
        </span>
      </td>

      {/* Attendance */}
      <td className="px-4 py-3.5 align-middle whitespace-nowrap">
        <AttendanceBadge attendance={item.attendance} />
      </td>

      {/* Consultation Progress */}
      <td className="px-4 py-3.5 align-middle whitespace-nowrap">
        <StatusBadge status={item.consultationProgress} />
      </td>

      {/* Actions */}
      <td className="px-4 py-3.5 text-right align-middle whitespace-nowrap">
        <QueueActions item={item} canOperate={canOperate} />
      </td>
    </tr>
  );
}
