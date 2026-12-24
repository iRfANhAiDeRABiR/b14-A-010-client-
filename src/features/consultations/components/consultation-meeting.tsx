"use client";

import { ExternalLink, Loader2, ShieldCheck, Video } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useConsultationMeeting } from "@/features/consultations/hooks/use-consultation-mutations";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";
import {
  extractDhakaHHmm,
  formatHHmmRange12h,
} from "@/features/schedule/utils/schedule-date.utils";

export interface ConsultationMeetingProps {
  consultation: OperatorConsultationDetail;
  canAccessMeeting: boolean;
  blockReason?: string;
}

export function ConsultationMeeting({
  consultation,
  canAccessMeeting,
  blockReason,
}: ConsultationMeetingProps) {
  const { mutate: openMeeting, isPending } = useConsultationMeeting(
    consultation.id
  );

  if (consultation.consultationMode !== "Online") {
    return null;
  }

  const startHHmm = extractDhakaHHmm(consultation.startAt);
  const endHHmm = extractDhakaHHmm(consultation.endAt);
  const isInProgress = consultation.consultationProgress === "In-Progress";

  return (
    <div className="space-y-3 rounded-2xl border border-primary/25 bg-accent/35 p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-heading text-sm font-semibold text-foreground">
          <Video className="size-4 text-primary" aria-hidden="true" />
          <span>Online Consultation</span>
        </span>

        {isInProgress ? (
          <Badge className="bg-success text-success-foreground text-[11px]">
            Active Session
          </Badge>
        ) : canAccessMeeting ? (
          <Badge variant="outline" className="border-primary/30 text-[11px] text-primary">
            Ready
          </Badge>
        ) : null}
      </div>

      <p className="font-mono text-xs text-muted-foreground">
        Ref: {consultation.appointmentReference} · {formatHHmmRange12h(startHHmm, endHHmm)}
      </p>

      <p className="text-xs leading-relaxed text-muted-foreground">
        {canAccessMeeting
          ? "Launch your authenticated CareSync video room directly from this booking record."
          : blockReason ||
            "Video room links are unavailable for this appointment state."}
      </p>

      <div className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
        <span>
          Only verified HTTPS telehealth links authorized by the server are opened.
        </span>
      </div>

      {canAccessMeeting ? (
        <Button
          type="button"
          size="sm"
          disabled={isPending}
          onClick={() => openMeeting()}
          className="w-full gap-1.5"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <ExternalLink className="size-4" aria-hidden="true" />
          )}
          <span>{isPending ? "Verifying Link..." : "Join Meeting"}</span>
        </Button>
      ) : null}
    </div>
  );
}
