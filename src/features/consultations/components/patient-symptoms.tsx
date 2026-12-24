"use client";

import { MessageSquareText } from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";
import { formatDate } from "@/utils";

export interface PatientSymptomsProps {
  consultation: OperatorConsultationDetail;
}

export function PatientSymptoms({ consultation }: PatientSymptomsProps) {
  const symptomsText = consultation.symptoms?.trim() ?? "";

  return (
    <DashboardSection
      title="Reason for Consultation"
      description="Verbatim symptoms and consultation reason submitted by the patient during booking."
    >
      <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
        {symptomsText ? (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words text-foreground">
              {symptomsText}
            </p>
            {consultation.symptomsSubmittedAt ? (
              <p className="text-xs text-muted-foreground">
                Submitted {formatDate(consultation.symptomsSubmittedAt)}
              </p>
            ) : null}
          </div>
        ) : (
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <MessageSquareText
              className="mt-0.5 size-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <p>No additional consultation reason was provided.</p>
          </div>
        )}
      </div>
    </DashboardSection>
  );
}
