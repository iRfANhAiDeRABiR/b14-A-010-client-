"use client";

import * as React from "react";
import { ChevronDown, ChevronUp, ClipboardList, History } from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";
import { formatDate } from "@/utils";

export interface PatientMedicalHistoryProps {
  consultation: OperatorConsultationDetail;
}

export function PatientMedicalHistory({
  consultation,
}: PatientMedicalHistoryProps) {
  const [historyExpanded, setHistoryExpanded] = React.useState(true);
  const [visitsExpanded, setVisitsExpanded] = React.useState(true);

  const medicalHistory = consultation.medicalHistory?.trim() ?? "";
  const previousVisits = consultation.previousVisits ?? [];

  return (
    <DashboardSection
      title="Relevant Clinical History"
      description="Patient-provided history and prior CareSync records explicitly authorized for this consultation."
    >
      <div className="space-y-4">
        {/* Patient-Provided Medical History */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
          <div className="flex items-center justify-between gap-2 border-b border-border/70 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <ClipboardList
                className="size-4 text-primary"
                aria-hidden="true"
              />
              <h3 className="font-heading text-sm font-semibold text-foreground">
                Patient-Provided Medical History
              </h3>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={historyExpanded}
              aria-controls="patient-medical-history-panel"
              onClick={() => setHistoryExpanded((prev) => !prev)}
              className="h-7 gap-1 px-2 text-xs text-muted-foreground"
            >
              <span>{historyExpanded ? "Collapse" : "Expand"}</span>
              {historyExpanded ? (
                <ChevronUp className="size-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="size-3.5" aria-hidden="true" />
              )}
            </Button>
          </div>

          {historyExpanded ? (
            <div id="patient-medical-history-panel" className="p-5">
              {medicalHistory ? (
                <p className="text-sm leading-relaxed whitespace-pre-wrap break-words text-foreground">
                  {medicalHistory}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No relevant medical history was entered during appointment booking.
                </p>
              )}
            </div>
          ) : null}
        </div>

        {/* Previous Authorized Consultations */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
          <div className="flex items-center justify-between gap-2 border-b border-border/70 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <History className="size-4 text-primary" aria-hidden="true" />
              <h3 className="font-heading text-sm font-semibold text-foreground">
                Previous Authorized Consultations
              </h3>
              <Badge variant="secondary" className="text-[11px]">
                {previousVisits.length}
              </Badge>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={visitsExpanded}
              aria-controls="previous-authorized-visits-panel"
              onClick={() => setVisitsExpanded((prev) => !prev)}
              className="h-7 gap-1 px-2 text-xs text-muted-foreground"
            >
              <span>{visitsExpanded ? "Collapse" : "Expand"}</span>
              {visitsExpanded ? (
                <ChevronUp className="size-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="size-3.5" aria-hidden="true" />
              )}
            </Button>
          </div>

          {visitsExpanded ? (
            <div id="previous-authorized-visits-panel" className="p-5">
              {previousVisits.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No prior authorized consultation summaries are linked to this booking.
                </p>
              ) : (
                <ul className="space-y-3">
                  {previousVisits.map((visit) => (
                    <li
                      key={visit.id}
                      className="space-y-1.5 rounded-xl border border-border/80 bg-muted/25 p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-foreground">
                          {formatDate(visit.visitedAt)} · {visit.consultationMode}
                        </span>
                        <span className="font-mono text-muted-foreground">
                          {visit.appointmentReference || visit.sourceLabel || "Authorized Record"}
                        </span>
                      </div>

                      <p className="text-sm leading-relaxed whitespace-pre-wrap break-words text-foreground">
                        {visit.summary}
                      </p>

                      {visit.doctorName ? (
                        <p className="text-xs text-muted-foreground">
                          Source: {visit.doctorName}
                          {visit.sourceLabel ? ` · ${visit.sourceLabel}` : ""}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </DashboardSection>
  );
}
