"use client";

import { FileText } from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Skeleton } from "@/components/ui/skeleton";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { PrescriptionViewer } from "@/features/prescriptions/components/prescription-viewer";
import { usePrescription } from "@/features/prescriptions/hooks/use-prescription";

export interface PrescriptionCardProps {
  appointment: AppointmentRecord;
}

export function PrescriptionCard({ appointment }: PrescriptionCardProps) {
  const shouldFetch =
    Boolean(appointment.hasPrescription) ||
    appointment.appointmentStatus === "Completed";

  const { prescription, isPending, isError, refetch } = usePrescription(
    appointment.id,
    shouldFetch
  );

  return (
    <DashboardSection
      title="Digital Prescription"
      description="View or download the verified prescription issued for this consultation."
    >
      {!shouldFetch ? (
        <div className="flex items-start gap-3 rounded-2xl border border-dashed border-border bg-card p-5 text-sm text-muted-foreground">
          <FileText className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <p>
            No prescription is available yet. Digital prescriptions are released
            once your consultation is completed and signed by your specialist.
          </p>
        </div>
      ) : isPending && !prescription ? (
        <Skeleton className="h-52 rounded-2xl" />
      ) : isError ? (
        <DashboardError
          title="Unable to load digital prescription"
          message="We couldn't fetch the prescription document right now."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : !prescription ? (
        <div className="flex items-start gap-3 rounded-2xl border border-dashed border-border bg-card p-5 text-sm text-muted-foreground">
          <FileText className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <p>
            Your doctor has not uploaded a digital prescription for this visit
            yet. If expected, please check back shortly.
          </p>
        </div>
      ) : (
        <PrescriptionViewer prescription={prescription} />
      )}
    </DashboardSection>
  );
}
