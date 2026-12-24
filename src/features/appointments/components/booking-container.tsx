"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Container } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { AppointmentReviewStep } from "@/features/appointments/components/appointment-review-step";
import { AppointmentSelectionStep } from "@/features/appointments/components/appointment-selection-step";
import { BookingConfirmationDialog } from "@/features/appointments/components/booking-confirmation-dialog";
import { BookingHeader } from "@/features/appointments/components/booking-header";
import { BookingPriceSummary } from "@/features/appointments/components/booking-price-summary";
import { BookingSkeleton } from "@/features/appointments/components/booking-skeleton";
import { BookingStepNavigation } from "@/features/appointments/components/booking-step-navigation";
import { BookingStepper } from "@/features/appointments/components/booking-stepper";
import { MobileBookingSummary } from "@/features/appointments/components/mobile-booking-summary";
import { PatientInformationStep } from "@/features/appointments/components/patient-information-step";
import { ReservationStatusStep } from "@/features/appointments/components/reservation-status-step";
import {
  useBookingAvailability,
  usePreselectedSlot,
} from "@/features/appointments/hooks/use-booking-availability";
import { useCreateAppointment } from "@/features/appointments/hooks/use-create-appointment";
import {
  BOOKING_STEP_FIELDS,
  bookingFormSchema,
  type BookingFormValues,
} from "@/features/appointments/schemas/booking.schema";
import type {
  AppointmentRecord,
  BookingStepIndex,
} from "@/features/appointments/types/appointment.types";
import type { AppointmentSlot } from "@/features/appointments/types/availability.types";
import {
  getDhakaTodayDateString,
  getMonthStringFromDate,
  isSlotSelectable,
} from "@/features/appointments/utils/availability.utils";
import {
  generateIdempotencyKey,
  getBookingConflictMessage,
  getSlotDateInDhaka,
  isBookingConflictError,
} from "@/features/appointments/utils/booking.utils";
import { useDoctorDetails } from "@/features/doctors/hooks/use-doctor-details";
import { useProfile } from "@/features/profile/hooks/use-profile";
import { isApiClientError } from "@/lib/api";
import type { ConsultationMode } from "@/types";

export interface BookingContainerProps {
  doctorId: string;
  initialSlotId?: string | null;
}

export function BookingContainer({
  doctorId,
  initialSlotId,
}: BookingContainerProps) {
  const router = useRouter();
  const initialDate = React.useMemo(() => getDhakaTodayDateString(), []);

  const [currentStep, setCurrentStep] = React.useState<BookingStepIndex>(0);
  const [maxReachedStep, setMaxReachedStep] =
    React.useState<BookingStepIndex>(0);
  const [displayMonth, setDisplayMonth] = React.useState<string>(() =>
    getMonthStringFromDate(initialDate)
  );
  const [conflictNotice, setConflictNotice] = React.useState<string | null>(
    null
  );
  const [preservedNotesHint, setPreservedNotesHint] = React.useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = React.useState(false);
  const [createdReservation, setCreatedReservation] =
    React.useState<AppointmentRecord | null>(null);
  const [selectedSlotCache, setSelectedSlotCache] =
    React.useState<AppointmentSlot | null>(null);
  const [appliedPreselectKey, setAppliedPreselectKey] = React.useState<
    string | null
  >(null);

  const idempotencyKeyRef = React.useRef<string>(generateIdempotencyKey());

  const {
    doctor,
    isPending: isLoadingDoctor,
    isError: isDoctorError,
    isNotFound: isDoctorNotFound,
    error: doctorError,
    refetch: refetchDoctor,
    isDemoPreview,
  } = useDoctorDetails(doctorId);

  const { profile, isPending: isLoadingProfile } = useProfile();

  const {
    slot: preselectedSlot,
    isError: isPreselectedError,
    isPending: isLoadingPreselected,
  } = usePreselectedSlot({
    doctorId: doctor?.id,
    slotId: initialSlotId,
    enabled: Boolean(doctor && initialSlotId && !createdReservation),
  });

  const {
    control,
    register,
    setValue,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    mode: "onTouched",
    defaultValues: {
      consultationMode: "In-Person",
      appointmentDate: initialDate,
      slotId: "",
      symptoms: "",
      medicalHistory: "",
      confirmationAccepted: false,
    },
  });

  const watchedMode = useWatch({ control, name: "consultationMode" });
  const watchedDate = useWatch({ control, name: "appointmentDate" });
  const watchedSlotId = useWatch({ control, name: "slotId" });

  // Ensure active mode always belongs to the doctor's supported modes
  const supportedModes = doctor?.consultationModes ?? [];
  const effectiveMode: ConsultationMode =
    supportedModes.length > 0 && !supportedModes.includes(watchedMode)
      ? supportedModes[0]
      : watchedMode;

  React.useEffect(() => {
    if (
      doctor &&
      doctor.consultationModes.length > 0 &&
      !doctor.consultationModes.includes(watchedMode)
    ) {
      setValue("consultationMode", doctor.consultationModes[0], {
        shouldValidate: false,
      });
    }
  }, [doctor, watchedMode, setValue]);

  // Apply preselected `?slotId=...` once resolved using render-time state synchronization
  const preselectKey =
    doctor && initialSlotId ? `${doctor.id}:${initialSlotId}` : null;
  const preselectedOutcome = React.useMemo(() => {
    if (!doctor || !initialSlotId) {
      return null;
    }
    if (isPreselectedError) {
      return { valid: false as const };
    }
    if (!preselectedSlot) {
      return null;
    }

    const belongsToDoctor = preselectedSlot.doctorId === doctor.id;
    const modeSupported = doctor.consultationModes.includes(
      preselectedSlot.consultationMode
    );
    const selectable = isSlotSelectable(preselectedSlot);
    const slotDate = getSlotDateInDhaka(preselectedSlot.startAt);

    if (!belongsToDoctor || !modeSupported || !selectable || !slotDate) {
      return { valid: false as const };
    }

    return {
      valid: true as const,
      slot: preselectedSlot,
      slotDate,
    };
  }, [doctor, initialSlotId, preselectedSlot, isPreselectedError]);

  if (preselectKey && preselectedOutcome && appliedPreselectKey !== preselectKey) {
    setAppliedPreselectKey(preselectKey);
    if (!preselectedOutcome.valid) {
      setConflictNotice(
        "This appointment time is no longer available. Please choose another time."
      );
      setPreservedNotesHint(false);
    } else {
      setDisplayMonth(getMonthStringFromDate(preselectedOutcome.slotDate));
      setSelectedSlotCache(preselectedOutcome.slot);
      setConflictNotice(null);
    }
  }

  // Sync valid preselected slot into React Hook Form state (no React setState in effect)
  React.useEffect(() => {
    if (
      preselectKey &&
      appliedPreselectKey === preselectKey &&
      preselectedOutcome?.valid
    ) {
      setValue("consultationMode", preselectedOutcome.slot.consultationMode, {
        shouldValidate: false,
      });
      setValue("appointmentDate", preselectedOutcome.slotDate, {
        shouldValidate: false,
      });
      setValue("slotId", preselectedOutcome.slot.id, {
        shouldValidate: true,
      });
    }
  }, [preselectKey, appliedPreselectKey, preselectedOutcome, setValue]);

  const {
    slots,
    nextAvailableDate,
    isLoadingSlots,
    isFetchingSlots,
    isErrorSlots,
    refetchSlots,
    availableDates,
    unavailableDates,
  } = useBookingAvailability({
    doctorId: doctor?.id,
    date: watchedDate,
    month: displayMonth,
    mode: effectiveMode,
    enabled: Boolean(doctor && !createdReservation),
    enablePolling: currentStep === 0 && !createdReservation,
  });

  // Resolve the live selected slot from fetched availability (authoritative)
  const resolvedSelectedSlot = React.useMemo<AppointmentSlot | null>(() => {
    if (!watchedSlotId) {
      return null;
    }

    const fromLive = slots.find((slot) => slot.id === watchedSlotId);
    if (fromLive) {
      return isSlotSelectable(fromLive) &&
        fromLive.consultationMode === effectiveMode &&
        (!doctor || fromLive.doctorId === doctor.id)
        ? fromLive
        : null;
    }

    // While live slots are still fetching for the restored date, keep validated cache
    if (
      isLoadingSlots &&
      selectedSlotCache &&
      selectedSlotCache.id === watchedSlotId &&
      selectedSlotCache.consultationMode === effectiveMode &&
      (!doctor || selectedSlotCache.doctorId === doctor.id) &&
      isSlotSelectable(selectedSlotCache)
    ) {
      return selectedSlotCache;
    }

    return null;
  }, [
    watchedSlotId,
    slots,
    effectiveMode,
    doctor,
    isLoadingSlots,
    selectedSlotCache,
  ]);

  // Detect when a previously selected slot vanishes during a live availability refresh
  const isStaleSelectedSlot = Boolean(
    watchedSlotId &&
      !isLoadingSlots &&
      !isErrorSlots &&
      !createdReservation &&
      !resolvedSelectedSlot
  );

  const displayedConflictNotice =
    conflictNotice ??
    (isStaleSelectedSlot
      ? "Your previously selected appointment time is no longer available. Please choose another available slot."
      : null);

  React.useEffect(() => {
    if (isStaleSelectedSlot) {
      setValue("slotId", "", { shouldValidate: false });
      idempotencyKeyRef.current = generateIdempotencyKey();
    }
  }, [isStaleSelectedSlot, setValue]);

  const createAppointmentMutation = useCreateAppointment();

  const handleSelectMode = (mode: ConsultationMode) => {
    if (mode === effectiveMode) {
      return;
    }
    setValue("consultationMode", mode, { shouldValidate: false });
    setValue("slotId", "", { shouldValidate: false });
    setValue("confirmationAccepted", false, { shouldValidate: false });
    setSelectedSlotCache(null);
    setConflictNotice(null);
    idempotencyKeyRef.current = generateIdempotencyKey();
  };

  const handleSelectDate = (dateStr: string) => {
    if (dateStr === watchedDate) {
      return;
    }
    setValue("appointmentDate", dateStr, { shouldValidate: false });
    setValue("slotId", "", { shouldValidate: false });
    setValue("confirmationAccepted", false, { shouldValidate: false });
    setSelectedSlotCache(null);
    setDisplayMonth(getMonthStringFromDate(dateStr));
    setConflictNotice(null);
    idempotencyKeyRef.current = generateIdempotencyKey();
  };

  const handleSelectSlot = (slot: AppointmentSlot) => {
    if (!isSlotSelectable(slot)) {
      return;
    }
    if (slot.id !== watchedSlotId) {
      idempotencyKeyRef.current = generateIdempotencyKey();
      setValue("confirmationAccepted", false, { shouldValidate: false });
    }
    setValue("slotId", slot.id, { shouldValidate: true });
    setSelectedSlotCache(slot);
    setConflictNotice(null);
    setPreservedNotesHint(false);
  };

  const handleContinueFromStep = async () => {
    if (currentStep === 0) {
      const valid = await trigger([...BOOKING_STEP_FIELDS[0]], {
        shouldFocus: true,
      });
      if (!valid || !resolvedSelectedSlot) {
        if (!resolvedSelectedSlot) {
          toast.info("Please select an available appointment time.", {
            id: "booking-slot-required",
          });
        }
        return;
      }
      setCurrentStep(1);
      setMaxReachedStep((prev) => (prev < 1 ? 1 : prev));
      return;
    }

    if (currentStep === 1) {
      const valid = await trigger([...BOOKING_STEP_FIELDS[1]], {
        shouldFocus: true,
      });
      if (!valid) {
        return;
      }
      setCurrentStep(2);
      setMaxReachedStep((prev) => (prev < 2 ? 2 : prev));
      return;
    }

    if (currentStep === 2) {
      const valid = await trigger([...BOOKING_STEP_FIELDS[2]], {
        shouldFocus: true,
      });
      if (!valid || !resolvedSelectedSlot) {
        return;
      }
      setConfirmDialogOpen(true);
    }
  };

  const handleBack = () => {
    if (createdReservation || currentStep === 0) {
      return;
    }
    setCurrentStep((prev) => (prev > 0 ? ((prev - 1) as BookingStepIndex) : 0));
  };

  const handleConfirmReserve = async () => {
    if (!doctor || !resolvedSelectedSlot || createAppointmentMutation.isPending) {
      return;
    }

    const values = getValues();
    try {
      const reservation = await createAppointmentMutation.mutateAsync({
        doctorId: doctor.id,
        idempotencyKey: idempotencyKeyRef.current,
        payload: {
          slotId: resolvedSelectedSlot.id,
          symptoms: values.symptoms.trim(),
          medicalHistory: values.medicalHistory?.trim() || undefined,
        },
      });

      setConfirmDialogOpen(false);
      setCreatedReservation(reservation);
      setCurrentStep(3);
      setMaxReachedStep(3);

      // Navigate to the protected reservation confirmation route so page reloads restore safely
      router.replace(ROUTE_HELPERS.bookingConfirmation(reservation.id));
    } catch (error) {
      setConfirmDialogOpen(false);

      if (isBookingConflictError(error)) {
        // Challenge 02: Preserve symptoms & medical history, clear colliding slot, refresh & return to Step 1
        setValue("slotId", "", { shouldValidate: false });
        setValue("confirmationAccepted", false, { shouldValidate: false });
        setSelectedSlotCache(null);
        idempotencyKeyRef.current = generateIdempotencyKey();
        setConflictNotice(getBookingConflictMessage(error));
        setPreservedNotesHint(
          Boolean(values.symptoms.trim() || values.medicalHistory?.trim())
        );
        setCurrentStep(0);
        void refetchSlots();
      }
      // On network timeout/5xx, keep the exact same `idempotencyKeyRef.current` so a safe retry does not duplicate!
    }
  };

  if (isLoadingDoctor || (initialSlotId && isLoadingPreselected && !doctor)) {
    return <BookingSkeleton />;
  }

  if (isDoctorNotFound || (!isDoctorError && !doctor)) {
    return (
      <Container className="py-12 sm:py-16">
        <ErrorState
          title="Specialist not found"
          message="We couldn't find the doctor profile for this booking link. The profile may be unavailable or removed."
          homeHref={PUBLIC_ROUTES.DOCTORS}
          homeLabel="Browse Available Specialists"
        />
      </Container>
    );
  }

  if (isDoctorError || !doctor) {
    return (
      <Container className="py-12 sm:py-16">
        <ErrorState
          title="Unable to load specialist details"
          message={
            isApiClientError(doctorError)
              ? doctorError.message
              : "We couldn't connect to CareSync to load this specialist right now."
          }
          onRetry={() => {
            void refetchDoctor();
          }}
          homeHref={PUBLIC_ROUTES.DOCTORS}
          homeLabel="Find Specialists"
        />
      </Container>
    );
  }

  if (doctor.consultationModes.length === 0) {
    return (
      <Container className="py-12 sm:py-16">
        <ErrorState
          title="Consultations temporarily unavailable"
          message={`${doctor.fullName} does not currently have active consultation modes open for online booking.`}
          homeHref={PUBLIC_ROUTES.DOCTORS}
          homeLabel="Choose Another Specialist"
        />
      </Container>
    );
  }

  // If the selected slot disappeared while on Review step, show Step 1 seamlessly
  const effectiveStep: BookingStepIndex =
    !createdReservation && currentStep === 2 && !resolvedSelectedSlot
      ? 0
      : currentStep;

  const primaryButtonLabel =
    effectiveStep === 0
      ? "Continue to Patient Details"
      : effectiveStep === 1
        ? "Review Appointment"
        : "Reserve Appointment";

  const isPrimaryDisabled =
    createAppointmentMutation.isPending ||
    (effectiveStep === 0 && !resolvedSelectedSlot);

  return (
    <div className="py-6 pb-28 sm:py-8 lg:py-10 lg:pb-12">
      <Container className="space-y-6">
        <BookingHeader
          doctorId={doctor.id}
          doctorName={doctor.fullName}
          isDemoPreview={isDemoPreview}
        />

        <BookingStepper
          currentStep={effectiveStep}
          maxReachedStep={maxReachedStep}
          isReservationCreated={Boolean(createdReservation)}
          onSelectStep={(step) => {
            if (!createdReservation && step <= maxReachedStep && step < 3) {
              setCurrentStep(step);
            }
          }}
        />

        {createdReservation ? (
          <div className="mx-auto max-w-3xl">
            <ReservationStatusStep appointment={createdReservation} />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.72fr)_minmax(310px,1fr)] lg:items-start">
            {/* Left Main Booking Card */}
            <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
              {effectiveStep === 0 ? (
                <AppointmentSelectionStep
                  doctor={doctor}
                  selectedMode={effectiveMode}
                  onSelectMode={handleSelectMode}
                  selectedDate={watchedDate}
                  onSelectDate={handleSelectDate}
                  onMonthChange={setDisplayMonth}
                  availableDates={availableDates}
                  unavailableDates={unavailableDates}
                  slots={slots}
                  selectedSlot={resolvedSelectedSlot}
                  onSelectSlot={handleSelectSlot}
                  isLoadingSlots={isLoadingSlots}
                  isFetchingSlots={isFetchingSlots}
                  isErrorSlots={isErrorSlots}
                  onRetrySlots={() => {
                    void refetchSlots();
                  }}
                  nextAvailableDate={nextAvailableDate}
                  conflictNotice={displayedConflictNotice}
                  preservedNotesHint={preservedNotesHint || isStaleSelectedSlot}
                  slotError={errors.slotId?.message ?? null}
                />
              ) : null}

              {effectiveStep === 1 ? (
                <PatientInformationStep
                  profile={profile}
                  isLoadingProfile={isLoadingProfile}
                  register={register}
                  control={control}
                  errors={errors}
                  disabled={createAppointmentMutation.isPending}
                />
              ) : null}

              {effectiveStep === 2 && resolvedSelectedSlot ? (
                <AppointmentReviewStep
                  doctor={doctor}
                  selectedSlot={resolvedSelectedSlot}
                  selectedDate={watchedDate}
                  profile={profile}
                  control={control}
                  errors={errors}
                  onEditStep={(step) => setCurrentStep(step)}
                  disabled={createAppointmentMutation.isPending}
                />
              ) : null}

              <div className="mt-6">
                <BookingStepNavigation
                  canGoBack={effectiveStep > 0}
                  onBack={handleBack}
                  primaryLabel={primaryButtonLabel}
                  onPrimary={() => {
                    void handleContinueFromStep();
                  }}
                  primaryDisabled={isPrimaryDisabled}
                  primaryLoading={createAppointmentMutation.isPending}
                  helperNote={
                    effectiveStep === 0 && !resolvedSelectedSlot
                      ? "Select an open time slot above to continue."
                      : undefined
                  }
                />
              </div>
            </div>

            {/* Right Sticky Summary Panel (Desktop) */}
            <div className="hidden lg:block">
              <BookingPriceSummary
                doctor={doctor}
                consultationMode={effectiveMode}
                selectedDate={watchedDate}
                selectedSlot={resolvedSelectedSlot}
                footerSlot={
                  <Button
                    type="button"
                    size="lg"
                    disabled={isPrimaryDisabled}
                    loading={createAppointmentMutation.isPending}
                    onClick={() => {
                      void handleContinueFromStep();
                    }}
                    className="h-11 w-full"
                  >
                    {primaryButtonLabel}
                  </Button>
                }
              />
            </div>
          </div>
        )}
      </Container>

      {/* Mobile Sticky Bottom Summary + Sheet */}
      {!createdReservation ? (
        <MobileBookingSummary
          doctor={doctor}
          consultationMode={effectiveMode}
          selectedDate={watchedDate}
          selectedSlot={resolvedSelectedSlot}
          primaryLabel={effectiveStep === 2 ? "Reserve" : "Continue"}
          onPrimary={() => {
            void handleContinueFromStep();
          }}
          primaryDisabled={isPrimaryDisabled}
          primaryLoading={createAppointmentMutation.isPending}
        />
      ) : null}

      {/* Accessible Final Reservation Confirmation Dialog */}
      <BookingConfirmationDialog
        open={confirmDialogOpen}
        onOpenChange={setConfirmDialogOpen}
        doctorName={doctor.fullName}
        selectedDate={watchedDate}
        selectedSlot={resolvedSelectedSlot}
        isSubmitting={createAppointmentMutation.isPending}
        onConfirm={() => {
          void handleConfirmReserve();
        }}
      />
    </div>
  );
}
