"use client";

import { AlertCircle, ArrowLeft, FileCheck2 } from "lucide-react";

import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";
import type { PrescriptionFormValues } from "@/features/prescriptions/schemas/prescription.schema";
import {
  formatDhakaDateHeading,
  getSlotDateInDhaka,
} from "@/features/schedule/utils/schedule-date.utils";
import { formatDate } from "@/utils";

export interface PrescriptionPreviewProps {
  consultation: OperatorConsultationDetail;
  values: PrescriptionFormValues;
  isIssued?: boolean;
  prescriptionReference?: string | null;
  issuedAt?: string | null;
  onReturnToEditing?: () => void;
}

/**
 * A4-inspired read-only clinical document preview.
 * Intentionally enforces light printable paper surfaces regardless of active dashboard
 * dark theme, matching physical medical prescriptions without fabricating stamps or signatures.
 */
export function PrescriptionPreview({
  consultation,
  values,
  isIssued = false,
  prescriptionReference,
  issuedAt,
  onReturnToEditing,
}: PrescriptionPreviewProps) {
  const { doctor, patient } = consultation;
  const consultationDate = getSlotDateInDhaka(consultation.startAt);
  const qualificationsText = doctor.qualifications?.filter(Boolean).join(", ");

  return (
    <div className="space-y-4">
      {!isIssued ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning-border bg-warning-subtle/50 px-4 py-3 text-xs font-medium text-foreground"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="size-4 text-warning" aria-hidden="true" />
            <span>
              <strong>DRAFT — NOT ISSUED:</strong> This preview has not yet been
              finalized or released to the patient.
            </span>
          </span>

          {onReturnToEditing ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onReturnToEditing}
              className="h-8 gap-1.5"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Return to Editing</span>
            </Button>
          ) : null}
        </div>
      ) : null}

      {/* Intentional Printable Light Document Surface */}
      <article
        aria-label="Printable Digital Prescription Document Preview"
        className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-slate-300 bg-white text-slate-900 shadow-sm"
      >
        {/* Document Header */}
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-5">
          <div className="space-y-1.5">
            <BrandLogo size="sm" variant="dark" />
            <p className="text-xs font-semibold tracking-wider text-teal-800 uppercase">
              Digital Prescription
            </p>
          </div>

          <div className="space-y-1 text-right text-xs text-slate-600">
            <p className="font-mono font-semibold text-slate-900">
              Ref: {prescriptionReference || consultation.appointmentReference}
            </p>
            <p>
              Consultation Date:{" "}
              {consultationDate
                ? formatDhakaDateHeading(consultationDate)
                : "Scheduled"}
            </p>
            <p>
              Document Status:{" "}
              <span className="font-semibold text-slate-900">
                {isIssued && issuedAt
                  ? `Issued (${formatDate(issuedAt)})`
                  : "DRAFT — NOT ISSUED"}
              </span>
            </p>
          </div>
        </header>

        {/* Prescriber & Patient Information */}
        <div className="grid grid-cols-1 gap-6 border-b border-slate-200 px-6 py-5 text-xs sm:grid-cols-2">
          <div className="space-y-1">
            <p className="font-semibold tracking-wide text-slate-500 uppercase">
              Prescribing Specialist
            </p>
            <p className="text-sm font-bold text-slate-900">{doctor.name}</p>
            {qualificationsText ? (
              <p className="text-slate-700">{qualificationsText}</p>
            ) : null}
            {doctor.departmentName ? (
              <p className="text-slate-700">{doctor.departmentName}</p>
            ) : null}
            {doctor.registrationNumber ? (
              <p className="font-mono text-slate-700">
                Registration: {doctor.registrationNumber}
              </p>
            ) : null}
            {doctor.clinicName ? (
              <p className="text-slate-600">{doctor.clinicName}</p>
            ) : null}
          </div>

          <div className="space-y-1 sm:text-right">
            <p className="font-semibold tracking-wide text-slate-500 uppercase">
              Patient Information
            </p>
            <p className="text-sm font-bold text-slate-900">{patient.name}</p>
            <p className="font-mono text-slate-700">
              Appointment Ref: {consultation.appointmentReference}
            </p>
            {patient.patientReference ? (
              <p className="font-mono text-slate-600">
                Patient Ref: {patient.patientReference}
              </p>
            ) : null}
            <p className="text-slate-600">
              Mode: {consultation.consultationMode}
            </p>
          </div>
        </div>

        {/* Clinical Assessment */}
        <div className="space-y-4 px-6 py-5 text-sm">
          <section className="space-y-1.5">
            <h4 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Clinical Assessment
            </h4>
            <p className="leading-relaxed whitespace-pre-wrap break-words text-slate-800">
              {values.clinicalAssessment?.trim() ||
                "No clinical assessment note entered."}
            </p>
          </section>

          <section className="space-y-2 border-t border-slate-200 pt-4">
            <h4 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Medication Information ({values.medicines.length})
            </h4>

            {values.medicines.length === 0 ? (
              <p className="text-xs text-slate-600">
                No medication entries included in this document.
              </p>
            ) : (
              <ol className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                {values.medicines.map((med, idx) => {
                  const metaParts = [
                    med.strength?.trim(),
                    med.dose?.trim(),
                    med.route?.trim(),
                  ].filter(Boolean);
                  const scheduleParts = [
                    med.frequency?.trim(),
                    med.duration?.trim(),
                  ].filter(Boolean);

                  return (
                    <li key={`${med.name}-${idx}`} className="space-y-1 p-3.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-semibold text-slate-900">
                          {idx + 1}. {med.name}
                        </span>
                        {metaParts.length > 0 ? (
                          <span className="text-xs text-slate-600">
                            {metaParts.join(" · ")}
                          </span>
                        ) : null}
                      </div>

                      {scheduleParts.length > 0 ? (
                        <p className="text-xs font-medium text-slate-700">
                          {scheduleParts.join(" · ")}
                        </p>
                      ) : null}

                      {med.instructions?.trim() ? (
                        <p className="text-xs whitespace-pre-wrap break-words text-slate-600">
                          {med.instructions}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          {values.additionalInstructions?.trim() ? (
            <section className="space-y-1.5 border-t border-slate-200 pt-4">
              <h4 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Additional Instructions
              </h4>
              <p className="leading-relaxed whitespace-pre-wrap break-words text-slate-800">
                {values.additionalInstructions}
              </p>
            </section>
          ) : null}

          {values.followUpDate?.trim() || values.followUpInstructions?.trim() ? (
            <section className="space-y-1.5 border-t border-slate-200 pt-4">
              <h4 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Follow-Up Guidance
              </h4>
              {values.followUpDate?.trim() ? (
                <p className="text-xs font-semibold text-teal-800">
                  Follow-up Date: {formatDate(values.followUpDate)}
                </p>
              ) : null}
              {values.followUpInstructions?.trim() ? (
                <p className="leading-relaxed whitespace-pre-wrap break-words text-slate-800">
                  {values.followUpInstructions}
                </p>
              ) : null}
            </section>
          ) : null}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3.5 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <FileCheck2 className="size-3.5 text-teal-700" aria-hidden="true" />
            <span>
              CareSync Clinical Record · Authenticated Electronic Documentation
            </span>
          </span>
          <span>
            {isIssued ? "Status: Issued to Patient" : "DRAFT — NOT ISSUED"}
          </span>
        </footer>
      </article>
    </div>
  );
}
