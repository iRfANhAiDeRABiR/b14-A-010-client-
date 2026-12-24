"use client";

import { Building2, FileText, ShieldCheck, Stethoscope, UserRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";
import {
  formatDhakaDateHeading,
  getSlotDateInDhaka,
} from "@/features/schedule/utils/schedule-date.utils";

export interface PrescriptionHeaderProps {
  consultation: OperatorConsultationDetail;
  prescriptionStatus?: "draft" | "issued" | null;
  prescriptionReference?: string | null;
}

export function PrescriptionHeader({
  consultation,
  prescriptionStatus,
  prescriptionReference,
}: PrescriptionHeaderProps) {
  const { doctor, patient } = consultation;
  const dateStr = getSlotDateInDhaka(consultation.startAt);
  const qualificationsText = doctor.qualifications?.filter(Boolean).join(", ");

  return (
    <section
      aria-label="Prescription header details"
      className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-heading text-sm font-semibold text-foreground">
            <FileText className="size-4 text-primary" aria-hidden="true" />
            <span>Authenticated Clinical Header</span>
          </span>
          <Badge variant="outline" className="font-mono text-xs">
            {prescriptionReference || consultation.appointmentReference}
          </Badge>
        </div>

        <Badge
          variant="outline"
          className={
            prescriptionStatus === "issued"
              ? "border-success-border bg-success-subtle text-xs text-success"
              : "border-warning-border bg-warning-subtle text-xs text-warning"
          }
        >
          {prescriptionStatus === "issued"
            ? "Issued Prescription"
            : prescriptionStatus === "draft"
              ? "Draft Saved"
              : "New Prescription"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
        {/* Verified Doctor Information (Read-only) */}
        <div className="space-y-1.5 rounded-xl border border-border/70 bg-muted/25 p-3.5">
          <p className="inline-flex items-center gap-1.5 font-semibold tracking-wide text-muted-foreground uppercase">
            <Stethoscope className="size-3.5 text-primary" aria-hidden="true" />
            <span>Prescribing Specialist</span>
          </p>
          <p className="text-sm font-semibold text-foreground">{doctor.name}</p>
          {doctor.professionalTitle || qualificationsText ? (
            <p className="text-muted-foreground">
              {[doctor.professionalTitle, qualificationsText]
                .filter(Boolean)
                .join(" · ")}
            </p>
          ) : null}
          {doctor.departmentName ? (
            <p className="text-muted-foreground">
              Department: {doctor.departmentName}
            </p>
          ) : null}
          {doctor.registrationNumber ? (
            <p className="font-mono text-[11px] text-muted-foreground">
              Registration: {doctor.registrationNumber}
            </p>
          ) : null}
          {doctor.clinicName ? (
            <p className="inline-flex items-center gap-1 text-muted-foreground">
              <Building2 className="size-3 shrink-0" aria-hidden="true" />
              <span>{doctor.clinicName}</span>
            </p>
          ) : null}
        </div>

        {/* Verified Patient & Consultation Context (Read-only) */}
        <div className="space-y-1.5 rounded-xl border border-border/70 bg-muted/25 p-3.5">
          <p className="inline-flex items-center gap-1.5 font-semibold tracking-wide text-muted-foreground uppercase">
            <UserRound className="size-3.5 text-primary" aria-hidden="true" />
            <span>Patient & Appointment</span>
          </p>
          <p className="text-sm font-semibold text-foreground">{patient.name}</p>
          <p className="font-mono text-[11px] text-muted-foreground">
            Appointment Ref: {consultation.appointmentReference}
          </p>
          {patient.patientReference ? (
            <p className="font-mono text-[11px] text-muted-foreground">
              Patient Ref: {patient.patientReference}
            </p>
          ) : null}
          <p className="text-muted-foreground">
            Date: {dateStr ? formatDhakaDateHeading(dateStr) : "Scheduled"} · Mode:{" "}
            {consultation.consultationMode}
          </p>
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <ShieldCheck className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
        <span>
          Prescriber identity, medical registration, and patient assignment are
          verified from your authenticated session and booking record.
        </span>
      </p>
    </section>
  );
}
