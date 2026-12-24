"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  RefreshCw,
  Stethoscope,
  XCircle,
} from "lucide-react";

import { Container } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { PATIENT_ROUTES, PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { ReservationExpired } from "@/features/appointments/components/reservation-expired";
import { useAppointmentDetails } from "@/features/appointments/hooks/use-appointment-details";
import { CheckoutAppointment } from "@/features/payments/components/checkout-appointment";
import { CheckoutHeader } from "@/features/payments/components/checkout-header";
import { CheckoutSkeleton } from "@/features/payments/components/checkout-skeleton";
import type { PaymentButtonVisualState } from "@/features/payments/components/payment-button";
import { PaymentMethod } from "@/features/payments/components/payment-method";
import { PaymentSummary } from "@/features/payments/components/payment-summary";
import { useInitiatePayment } from "@/features/payments/hooks/use-initiate-payment";
import {
  evaluateCheckoutEligibility,
  generatePaymentIdempotencyKey,
  mapPaymentErrorMessage,
} from "@/features/payments/utils/payment-status.utils";
import { useProfile } from "@/features/profile/hooks/use-profile";
import { isApiClientError } from "@/lib/api";

export interface CheckoutContainerProps {
  appointmentId: string;
}

export function CheckoutContainer({ appointmentId }: CheckoutContainerProps) {
  const [timerExpired, setTimerExpired] = React.useState(false);
  const [processingConflict, setProcessingConflict] = React.useState(false);
  const idempotencyKeyRef = React.useRef<string>(
    generatePaymentIdempotencyKey()
  );

  const {
    appointment,
    isPending: isLoadingAppointment,
    isFetching: isFetchingAppointment,
    isError: isAppointmentError,
    isNotFound,
    isForbidden,
    error: appointmentError,
    refetch: refetchAppointment,
  } = useAppointmentDetails(appointmentId);

  const { profile, isPending: isLoadingProfile } = useProfile();
  const {
    mutateAsync: initiatePayment,
    isPending: isInitiating,
    isRedirecting,
    isError: isInitError,
    error: initError,
  } = useInitiatePayment();

  const eligibility = evaluateCheckoutEligibility(appointment, {
    timerExpired,
    hasProcessingTransaction: processingConflict,
  });

  const handleTimerExpire = React.useCallback(() => {
    setTimerExpired(true);
    void refetchAppointment();
  }, [refetchAppointment]);

  const handlePayClick = async () => {
    if (!appointment || !eligibility.canPay || isInitiating || isRedirecting) {
      return;
    }

    try {
      await initiatePayment({
        appointmentId: appointment.id,
        idempotencyKey: idempotencyKeyRef.current,
      });
    } catch (error) {
      if (isApiClientError(error)) {
        const code = error.code?.toUpperCase();
        if (code === "PAYMENT_IN_PROGRESS" || code === "PAYMENT_PROCESSING") {
          setProcessingConflict(true);
        }
        // If backend explicitly rejected with non-ambiguous client error (400/422), rotate key for deliberate new attempt
        if (error.status === 400 || error.status === 422) {
          idempotencyKeyRef.current = generatePaymentIdempotencyKey();
        }
        // On timeout / 5xx, retain the exact same idempotencyKeyRef.current so safe retry cannot duplicate!
      }
    }
  };

  if (isLoadingAppointment) {
    return <CheckoutSkeleton />;
  }

  if (isForbidden) {
    return (
      <Container className="py-12 sm:py-16">
        <ErrorState
          title="Checkout access restricted"
          message="You do not have permission to view or pay for this appointment."
          homeHref={PATIENT_ROUTES.ROOT}
          homeLabel="Go to Patient Dashboard"
        />
      </Container>
    );
  }

  if (isNotFound || (!isAppointmentError && !appointment)) {
    return (
      <Container className="py-12 sm:py-16">
        <ErrorState
          title="Appointment not found"
          message="We couldn't find this appointment reservation for checkout. It may have expired or been removed."
          homeHref={PUBLIC_ROUTES.DOCTORS}
          homeLabel="Find Specialists"
        />
      </Container>
    );
  }

  if (isAppointmentError || !appointment) {
    return (
      <Container className="py-12 sm:py-16">
        <ErrorState
          title="Unable to load checkout"
          message={
            isApiClientError(appointmentError)
              ? appointmentError.message
              : "We couldn't connect to CareSync to load your appointment details."
          }
          onRetry={() => {
            void refetchAppointment();
          }}
          homeHref={PATIENT_ROUTES.ROOT}
          homeLabel="Go to Patient Dashboard"
        />
      </Container>
    );
  }

  let buttonState: PaymentButtonVisualState = "default";
  if (isRedirecting) {
    buttonState = "redirecting";
  } else if (isInitiating) {
    buttonState = "initializing";
  } else if (eligibility.status === "already_paid") {
    buttonState = "paid";
  } else if (eligibility.status === "expired") {
    buttonState = "expired";
  } else if (eligibility.status === "cancelled") {
    buttonState = "cancelled";
  } else if (eligibility.status === "payment_processing") {
    buttonState = "verifying";
  } else if (isInitError) {
    buttonState = "retry";
  }

  return (
    <div className="py-6 sm:py-8 lg:py-10">
      <Container className="space-y-6">
        <CheckoutHeader
          doctorId={appointment.doctor.id}
          appointmentId={appointment.id}
          isDemoPreview={appointment.isDemoPreview}
        />

        {/* Case 02: Already Paid */}
        {eligibility.status === "already_paid" ? (
          <div className="mx-auto max-w-2xl space-y-5">
            <div
              role="status"
              className="flex flex-col gap-4 rounded-2xl border border-success-border bg-success-subtle/40 p-6 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex items-start gap-3.5">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-card text-success shadow-2xs">
                  <CheckCircle2 className="size-6" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <h2 className="font-heading text-lg font-bold text-foreground">
                    This appointment has already been paid.
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Your consultation with {appointment.doctor.name} (Ref:{" "}
                    {appointment.appointmentReference}) is already paid. No
                    additional payment is needed.
                  </p>
                </div>
              </div>
              <Button asChild size="sm" className="shrink-0">
                <Link href={ROUTE_HELPERS.bookingConfirmation(appointment.id)}>
                  View Appointment
                </Link>
              </Button>
            </div>
            <CheckoutAppointment
              appointment={appointment}
              profile={profile}
              isLoadingProfile={isLoadingProfile}
            />
          </div>
        ) : eligibility.status === "cancelled" ? (
          /* Case 04: Cancelled */
          <div className="mx-auto max-w-2xl space-y-5">
            <div
              role="alert"
              className="space-y-4 rounded-2xl border border-destructive-border bg-destructive-subtle/35 p-6"
            >
              <div className="flex items-start gap-3.5">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-card text-destructive shadow-2xs">
                  <XCircle className="size-6" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <h2 className="font-heading text-lg font-bold text-foreground">
                    This appointment has been cancelled.
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Payment is unavailable because this reservation was
                    cancelled. You can book a new consultation slot anytime.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Button asChild size="sm">
                  <Link href={ROUTE_HELPERS.bookDoctor(appointment.doctor.id)}>
                    Book Another Appointment
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="gap-1.5 bg-card">
                  <Link href={PUBLIC_ROUTES.DOCTORS}>
                    <Stethoscope className="size-3.5" aria-hidden="true" />
                    <span>Find Specialists</span>
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        ) : eligibility.status === "expired" ? (
          /* Case 03: Expired Reservation */
          <div className="mx-auto max-w-2xl space-y-5">
            <ReservationExpired
              doctorId={appointment.doctor.id}
              doctorName={appointment.doctor.name}
              onRefreshStatus={() => {
                void refetchAppointment();
              }}
              isRefreshing={isFetchingAppointment}
            />
          </div>
        ) : (
          /* Case 01 (Valid) or Case 06 (Payment Processing) */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(330px,1fr)] lg:items-start">
            <div className="min-w-0 space-y-5">
              {eligibility.status === "payment_processing" ? (
                <div
                  role="status"
                  className="flex flex-col gap-3 rounded-2xl border border-warning-border bg-warning-subtle/50 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <Clock
                      className="mt-0.5 size-5 shrink-0 text-warning"
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5 text-sm">
                      <p className="font-semibold text-foreground">
                        Payment verification in progress
                      </p>
                      <p className="text-xs text-muted-foreground">
                        An existing payment session is being checked. Refresh
                        your appointment status before starting a new attempt.
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isFetchingAppointment}
                    onClick={() => {
                      setProcessingConflict(false);
                      void refetchAppointment();
                    }}
                    className="shrink-0 gap-1.5 bg-card"
                  >
                    <RefreshCw
                      className={`size-3.5 ${isFetchingAppointment ? "animate-spin" : ""}`}
                      aria-hidden="true"
                    />
                    <span>Check Status</span>
                  </Button>
                </div>
              ) : null}

              {isInitError && initError ? (
                <div
                  role="alert"
                  className="rounded-xl border border-destructive-border bg-destructive-subtle/45 px-4 py-3 text-sm font-medium text-destructive"
                >
                  {mapPaymentErrorMessage(initError)}
                </div>
              ) : null}

              <CheckoutAppointment
                appointment={appointment}
                profile={profile}
                isLoadingProfile={isLoadingProfile}
              />

              <PaymentMethod />
            </div>

            <PaymentSummary
              appointment={appointment}
              buttonState={buttonState}
              canPay={eligibility.canPay}
              countdownActive={eligibility.status === "valid"}
              onTimerExpire={handleTimerExpire}
              onInitiatePayment={() => {
                void handlePayClick();
              }}
            />
          </div>
        )}
      </Container>
    </div>
  );
}
