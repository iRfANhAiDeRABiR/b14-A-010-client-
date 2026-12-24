"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck2, Info, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { formatDoctorFee } from "@/components/doctors/doctor-display.utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ROUTE_HELPERS } from "@/constants/routes";
import { AppointmentCalendar } from "@/features/appointments/components/appointment-calendar";
import { AppointmentFeeSummary } from "@/features/appointments/components/appointment-fee-summary";
import { ConsultationModeSelector } from "@/features/appointments/components/consultation-mode-selector";
import { SlotSelector } from "@/features/appointments/components/slot-selector";
import type { AppointmentSlot } from "@/features/appointments/types/availability.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { buildLoginRedirectUrl } from "@/features/auth/utils/auth.utils";
import type { DoctorDetail } from "@/features/doctors/types/doctor.types";
import type { ConsultationMode } from "@/types";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils";

export interface AppointmentBookingPanelProps {
  doctor: DoctorDetail;
  selectedMode: ConsultationMode;
  onSelectMode: (mode: ConsultationMode) => void;
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  onMonthChange: (monthStr: string) => void;
  availableDates: readonly string[];
  unavailableDates: readonly string[];
  slots: readonly AppointmentSlot[];
  selectedSlot: AppointmentSlot | null;
  onSelectSlot: (slot: AppointmentSlot) => void;
  isLoadingSlots: boolean;
  isErrorSlots: boolean;
  onRetrySlots: () => void;
  nextAvailableDate?: string | null;
  staleSlotNotice?: string | null;
  onAfterNavigate?: () => void;
  className?: string;
}

export function AppointmentBookingPanel({
  doctor,
  selectedMode,
  onSelectMode,
  selectedDate,
  onSelectDate,
  onMonthChange,
  availableDates,
  unavailableDates,
  slots,
  selectedSlot,
  onSelectSlot,
  isLoadingSlots,
  isErrorSlots,
  onRetrySlots,
  nextAvailableDate,
  staleSlotNotice,
  onAfterNavigate,
  className,
}: AppointmentBookingPanelProps) {
  const calendarSectionRef = React.useRef<HTMLDivElement>(null);
  const { user, isAuthenticated } = useAuth();

  const isPatient = user?.role === "patient";
  const isNonPatientAuthenticated = isAuthenticated && !isPatient;

  const baseFee = formatDoctorFee(
    doctor.consultationFee,
    doctor.feeVariesBySlot
  );

  const displayedFeeLabel = selectedSlot
    ? formatCurrency(selectedSlot.consultationFee)
    : baseFee.label;

  const bookingTarget = selectedSlot
    ? ROUTE_HELPERS.bookDoctorSlot(doctor.id, selectedSlot.id)
    : null;

  const guestLoginHref = bookingTarget
    ? buildLoginRedirectUrl(bookingTarget)
    : null;

  const handleRestrictedContinue = () => {
    toast.info(
      "Appointment booking is available for patient accounts. Sign in with a patient account to book a consultation.",
      { id: "booking-patient-only" }
    );
  };

  const handleFocusCalendar = () => {
    calendarSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  return (
    <div className={cn("space-y-5", className)}>
      {/* Header & Consultation Fee */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Book an Appointment
          </h2>
          <p className="text-xs text-muted-foreground">
            Select consultation type, date, and time
          </p>
        </div>

        <div className="text-right">
          <p className="text-[11px] font-medium text-muted-foreground">
            Consultation Fee
          </p>
          <p className="text-lg font-bold tracking-tight text-foreground">
            {displayedFeeLabel}
          </p>
        </div>
      </div>

      <Separator />

      {/* Step 1: Consultation Mode */}
      <ConsultationModeSelector
        supportedModes={doctor.consultationModes}
        selectedMode={selectedMode}
        onSelectMode={onSelectMode}
      />

      {/* Step 2: Calendar */}
      <div ref={calendarSectionRef}>
        <AppointmentCalendar
          selectedDate={selectedDate}
          onSelectDate={onSelectDate}
          onMonthChange={onMonthChange}
          availableDates={availableDates}
          unavailableDates={unavailableDates}
        />
      </div>

      {/* Stale Slot Change Notice */}
      {staleSlotNotice ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-warning-border bg-warning-subtle/60 p-3 text-xs font-medium text-warning"
        >
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{staleSlotNotice}</span>
        </div>
      ) : null}

      {/* Step 3: Available Time Slots */}
      <SlotSelector
        slots={slots}
        selectedSlotId={selectedSlot?.id ?? null}
        onSelectSlot={onSelectSlot}
        isLoading={isLoadingSlots}
        isError={isErrorSlots}
        onRetry={onRetrySlots}
        nextAvailableDate={nextAvailableDate}
        onChooseNextAvailableDate={onSelectDate}
        onChooseAnotherDate={handleFocusCalendar}
      />

      {/* Step 4: Summary */}
      {selectedSlot ? (
        <AppointmentFeeSummary
          doctorName={doctor.fullName}
          selectedDate={selectedDate}
          selectedSlot={selectedSlot}
          clinicName={doctor.clinic.name}
          clinicCity={doctor.clinic.city}
        />
      ) : (
        <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-muted/35 px-3.5 py-2.5 text-xs text-muted-foreground">
          <CalendarCheck2
            className="size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>
            Choose an available time slot above to review your appointment
            summary.
          </span>
        </div>
      )}

      {/* Step 5: Continue Booking CTA */}
      <div className="space-y-2.5">
        {!selectedSlot ? (
          <Button
            type="button"
            size="lg"
            disabled
            className="h-11 w-full text-sm font-semibold"
          >
            <span>Continue Booking</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        ) : isNonPatientAuthenticated ? (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={handleRestrictedContinue}
            className="h-11 w-full text-sm font-semibold"
          >
            <span>Continue Booking</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button
            variant="default"
            size="lg"
            asChild
            className="h-11 w-full text-sm font-semibold"
          >
            <Link
              href={isPatient ? bookingTarget! : guestLoginHref!}
              onClick={() => onAfterNavigate?.()}
            >
              <span>Continue Booking</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        )}

        {isNonPatientAuthenticated ? (
          <p className="text-center text-xs text-muted-foreground">
            Booking is available for patient accounts only.
          </p>
        ) : (
          <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
            <span>Final slot availability and pricing are verified on booking.</span>
          </p>
        )}
      </div>
    </div>
  );
}

export function AppointmentSidebar(props: AppointmentBookingPanelProps) {
  return (
    <aside
      id="appointment-booking-panel"
      aria-label="Appointment scheduling"
      className={cn(
        "scroll-mt-24 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6 lg:sticky lg:top-24",
        props.className
      )}
    >
      <AppointmentBookingPanel {...props} className={undefined} />
    </aside>
  );
}
