"use client";

import { Building2, CalendarDays, Clock, Hospital, Phone, UserRound, Video } from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";
import {
  extractDhakaHHmm,
  formatDhakaDateHeading,
  formatHHmmRange12h,
  getSlotDateInDhaka,
} from "@/features/schedule/utils/schedule-date.utils";
import { getInitials } from "@/utils";

export interface PatientSummaryProps {
  consultation: OperatorConsultationDetail;
}

export function PatientSummary({ consultation }: PatientSummaryProps) {
  const { patient, doctor } = consultation;
  const dateStr = getSlotDateInDhaka(consultation.startAt);
  const startHHmm = extractDhakaHHmm(consultation.startAt);
  const endHHmm = extractDhakaHHmm(consultation.endAt);

  return (
    <DashboardSection
      title="Patient Information"
      description="Authorized patient profile and appointment scheduling summary (read-only)."
    >
      <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <Avatar className="size-14 shrink-0 border border-border">
              {patient.profileImage ? (
                <AvatarImage src={patient.profileImage} alt={patient.name} />
              ) : null}
              <AvatarFallback className="bg-accent text-base font-semibold text-primary">
                {getInitials(patient.name)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 space-y-1">
              <h2 className="font-heading text-lg font-bold text-foreground">
                {patient.name}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-mono font-medium text-foreground">
                  Booking: {consultation.appointmentReference}
                </span>
                {patient.patientReference ? (
                  <>
                    <span>·</span>
                    <span className="font-mono">
                      Patient ID: {patient.patientReference}
                    </span>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {patient.ageLabel ? (
              <Badge variant="outline" className="gap-1 text-xs">
                <UserRound className="size-3.5 text-primary" aria-hidden="true" />
                <span>{patient.ageLabel}</span>
              </Badge>
            ) : null}
            <Badge variant="outline" className="gap-1.5 text-xs">
              {consultation.consultationMode === "Online" ? (
                <Video className="size-3.5 text-primary" aria-hidden="true" />
              ) : (
                <Hospital className="size-3.5 text-primary" aria-hidden="true" />
              )}
              <span>{consultation.consultationMode}</span>
            </Badge>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-3 rounded-xl border border-border/80 bg-muted/25 p-4 text-xs sm:grid-cols-2">
          <div className="space-y-1">
            <dt className="flex items-center gap-1.5 font-medium text-muted-foreground">
              <CalendarDays className="size-3.5 text-primary" aria-hidden="true" />
              <span>Consultation Date</span>
            </dt>
            <dd className="font-semibold text-foreground">
              {dateStr ? formatDhakaDateHeading(dateStr) : "Scheduled"}
            </dd>
          </div>

          <div className="space-y-1">
            <dt className="flex items-center gap-1.5 font-medium text-muted-foreground">
              <Clock className="size-3.5 text-primary" aria-hidden="true" />
              <span>Consultation Window (Asia/Dhaka)</span>
            </dt>
            <dd className="font-semibold text-foreground">
              {formatHHmmRange12h(startHHmm, endHHmm)}
            </dd>
          </div>

          {doctor.clinicName && consultation.consultationMode === "In-Person" ? (
            <div className="space-y-1">
              <dt className="flex items-center gap-1.5 font-medium text-muted-foreground">
                <Building2 className="size-3.5 text-primary" aria-hidden="true" />
                <span>Clinic Affiliation</span>
              </dt>
              <dd className="font-medium text-foreground">
                {doctor.clinicName}
                {doctor.clinicCity ? `, ${doctor.clinicCity}` : ""}
              </dd>
            </div>
          ) : null}

          {patient.phone ? (
            <div className="space-y-1">
              <dt className="flex items-center gap-1.5 font-medium text-muted-foreground">
                <Phone className="size-3.5 text-primary" aria-hidden="true" />
                <span>Authorized Contact Phone</span>
              </dt>
              <dd className="font-mono font-medium text-foreground">
                {patient.phone}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
    </DashboardSection>
  );
}
