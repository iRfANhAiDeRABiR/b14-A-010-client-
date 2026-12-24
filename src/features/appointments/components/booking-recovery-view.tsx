"use client";

import { Container } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/error-state";
import { PATIENT_ROUTES, PUBLIC_ROUTES } from "@/constants/routes";
import { BookingHeader } from "@/features/appointments/components/booking-header";
import { BookingSkeleton } from "@/features/appointments/components/booking-skeleton";
import { BookingStepper } from "@/features/appointments/components/booking-stepper";
import { ReservationStatusStep } from "@/features/appointments/components/reservation-status-step";
import { useAppointmentDetails } from "@/features/appointments/hooks/use-appointment-details";
import { isApiClientError } from "@/lib/api";

export interface BookingRecoveryViewProps {
  appointmentId: string;
}

export function BookingRecoveryView({
  appointmentId,
}: BookingRecoveryViewProps) {
  const {
    appointment,
    isPending,
    isFetching,
    isError,
    isNotFound,
    isForbidden,
    error,
    refetch,
  } = useAppointmentDetails(appointmentId);

  if (isPending) {
    return <BookingSkeleton />;
  }

  if (isForbidden) {
    return (
      <Container className="py-12 sm:py-16">
        <ErrorState
          title="Reservation access restricted"
          message="You do not have permission to view this appointment reservation."
          homeHref={PATIENT_ROUTES.ROOT}
          homeLabel="Go to Patient Dashboard"
        />
      </Container>
    );
  }

  if (isNotFound || (!isError && !appointment)) {
    return (
      <Container className="py-12 sm:py-16">
        <ErrorState
          title="Reservation not found"
          message="We couldn't find this appointment reservation. It may have expired or the link may be invalid."
          homeHref={PUBLIC_ROUTES.DOCTORS}
          homeLabel="Find Specialists"
        />
      </Container>
    );
  }

  if (isError || !appointment) {
    return (
      <Container className="py-12 sm:py-16">
        <ErrorState
          title="Unable to load your reservation"
          message={
            isApiClientError(error)
              ? error.message
              : "We couldn't connect to CareSync to load your appointment status."
          }
          onRetry={() => {
            void refetch();
          }}
          homeHref={PATIENT_ROUTES.ROOT}
          homeLabel="Go to Patient Dashboard"
        />
      </Container>
    );
  }

  return (
    <div className="py-6 sm:py-8 lg:py-10">
      <Container className="space-y-6">
        <BookingHeader
          doctorId={appointment.doctor.id}
          doctorName={appointment.doctor.name}
          title="Appointment Reservation"
          description="Track your reserved consultation status, hold timer, and payment preparation."
          currentBreadcrumbLabel="Reservation Status"
          isDemoPreview={appointment.isDemoPreview}
        />

        <BookingStepper
          currentStep={3}
          maxReachedStep={3}
          isReservationCreated
        />

        <div className="mx-auto max-w-3xl">
          <ReservationStatusStep
            appointment={appointment}
            onReconcileStatus={() => refetch()}
            isReconciling={isFetching}
          />
        </div>
      </Container>
    </div>
  );
}
