"use client";

import { Download, FileCheck2, Loader2, Pill } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useDownloadPrescription } from "@/features/prescriptions/hooks/use-prescription";
import type { PrescriptionRecord } from "@/features/prescriptions/types/prescription.types";
import { formatDate } from "@/utils";

export interface PrescriptionViewerProps {
  prescription: PrescriptionRecord;
}

export function PrescriptionViewer({ prescription }: PrescriptionViewerProps) {
  const { mutate: downloadPdf, isPending: isDownloading } =
    useDownloadPrescription();

  const qualificationsText = prescription.doctor.qualifications
    ?.filter(Boolean)
    .join(", ");

  const assessmentText =
    prescription.clinicalAssessment || prescription.diagnosisSummary || null;
  const instructionsText =
    prescription.additionalInstructions ||
    prescription.clinicalInstructions ||
    null;
  const followUpText =
    prescription.followUpInstructions || prescription.followUpGuidance || null;
  const isDraft = prescription.status === "draft";

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
      {/* Document Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border bg-accent/45 px-5 py-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
              <FileCheck2 className="size-4" aria-hidden="true" />
              <span>Digital Prescription</span>
            </span>

            {isDraft ? (
              <Badge
                variant="outline"
                className="border-warning-border bg-warning-subtle text-[11px] text-warning"
              >
                Draft — Not Issued
              </Badge>
            ) : null}

            {prescription.isDemoPreview ? (
              <Badge
                variant="outline"
                className="border-warning-border bg-warning-subtle text-[11px] text-warning"
              >
                Development Preview
              </Badge>
            ) : null}
          </div>

          <p className="font-mono text-xs text-muted-foreground">
            Ref: {prescription.prescriptionReference || prescription.appointmentReference}{" "}
            {isDraft
              ? `· Updated ${formatDate(prescription.updatedAt || prescription.issuedAt)}`
              : `· Issued ${formatDate(prescription.issuedAt)}`}
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          disabled={
            isDownloading ||
            isDraft ||
            prescription.downloadAvailable === false
          }
          onClick={() =>
            downloadPdf({
              appointmentId: prescription.appointmentId,
              appointmentReference:
                prescription.prescriptionReference ||
                prescription.appointmentReference,
            })
          }
          className="gap-1.5"
        >
          {isDownloading ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="size-4" aria-hidden="true" />
          )}
          <span>{isDownloading ? "Downloading..." : "Download PDF"}</span>
        </Button>
      </div>

      {/* Prescriber & Patient Metadata */}
      <div className="grid grid-cols-1 gap-4 px-5 py-4 sm:grid-cols-2">
        <div className="space-y-1 text-xs">
          <p className="font-semibold tracking-wide text-muted-foreground uppercase">
            Prescribing Specialist
          </p>
          <p className="text-sm font-semibold text-foreground">
            {prescription.doctor.name}
          </p>
          {qualificationsText ? (
            <p className="text-muted-foreground">{qualificationsText}</p>
          ) : null}
          <p className="text-muted-foreground">
            {prescription.doctor.departmentName}
            {prescription.doctor.clinicName
              ? ` · ${prescription.doctor.clinicName}`
              : ""}
          </p>
          {prescription.doctor.registrationNumber ? (
            <p className="font-mono text-[11px] text-muted-foreground">
              Reg: {prescription.doctor.registrationNumber}
            </p>
          ) : null}
        </div>

        <div className="space-y-1 text-xs">
          <p className="font-semibold tracking-wide text-muted-foreground uppercase">
            Patient Record
          </p>
          <p className="text-sm font-semibold text-foreground">
            {prescription.patient.name}
          </p>
          {assessmentText ? (
            <div className="pt-1">
              <span className="font-medium text-muted-foreground">
                Clinical Assessment:{" "}
              </span>
              <span className="whitespace-pre-wrap text-foreground">
                {assessmentText}
              </span>
            </div>
          ) : null}
        </div>
      </div>

      <Separator />

      {/* Medications */}
      <div className="space-y-3 px-5 py-4">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          <Pill className="size-4 text-primary" aria-hidden="true" />
          <span>Prescribed Medications ({prescription.medications.length})</span>
        </div>

        {prescription.medications.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No medications were prescribed in this consultation note.
          </p>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
            {prescription.medications.map((med, index) => {
              const strengthDose =
                [med.strength, med.dose].filter(Boolean).join(" · ") ||
                med.dosage;

              return (
                <div
                  key={`${med.name}-${index}`}
                  className="grid grid-cols-1 gap-2 bg-card p-3.5 text-sm sm:grid-cols-12 sm:items-start"
                >
                  <div className="space-y-0.5 sm:col-span-5">
                    <p className="font-semibold text-foreground">
                      {index + 1}. {med.name}
                    </p>
                    {strengthDose ? (
                      <p className="text-xs text-muted-foreground">
                        Strength / Dose: {strengthDose}
                        {med.route ? ` · ${med.route}` : ""}
                      </p>
                    ) : med.route ? (
                      <p className="text-xs text-muted-foreground">
                        Route: {med.route}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-0.5 text-xs sm:col-span-4">
                    {med.frequency ? (
                      <p className="font-medium text-foreground">
                        Schedule: {med.frequency}
                      </p>
                    ) : null}
                    {med.duration ? (
                      <p className="text-muted-foreground">
                        Duration: {med.duration}
                      </p>
                    ) : null}
                  </div>

                  <div className="text-xs text-muted-foreground sm:col-span-3 sm:text-right">
                    {med.instructions || "As directed"}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {instructionsText || followUpText || prescription.followUpDate ? (
        <>
          <Separator />
          <div className="grid grid-cols-1 gap-4 px-5 py-4 text-sm sm:grid-cols-2">
            {instructionsText ? (
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Clinical Instructions
                </p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {instructionsText}
                </p>
              </div>
            ) : null}

            {followUpText || prescription.followUpDate ? (
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Follow-Up Guidance
                </p>
                {prescription.followUpDate ? (
                  <p className="text-xs font-medium text-primary">
                    Suggested Date: {formatDate(prescription.followUpDate)}
                  </p>
                ) : null}
                {followUpText ? (
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                    {followUpText}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}
