"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { AppointmentCalendar } from "@/features/appointments/components/appointment-calendar";
import { BookingConflictAlert } from "@/features/appointments/components/booking-conflict-alert";
import { BookingDoctorSummary } from "@/features/appointments/components/booking-doctor-summary";
import { ConsultationLocation } from "@/features/appointments/components/consultation-location";
import { ConsultationModeSelector } from "@/features/appointments/components/consultation-mode-selector";
import { SlotSelector } from "@/features/appointments/components/slot-selector";
import type { AppointmentSlot } from "@/features/appointments/types/availability.types";
import type { DoctorDetail } from "@/features/doctors/types/doctor.types";
import type { ConsultationMode } from "@/types";

export interface AppointmentSelectionStepProps {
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
  isFetchingSlots: boolean;
  isErrorSlots: boolean;
  onRetrySlots: () => void;
  nextAvailableDate?: string | null;
  conflictNotice?: string | null;
  preservedNotesHint?: boolean;
  slotError?: string | null;
}

export function AppointmentSelectionStep({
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
  isFetchingSlots,
  isErrorSlots,
  onRetrySlots,
  nextAvailableDate,
  conflictNotice,
  preservedNotesHint = false,
  slotError,
}: AppointmentSelectionStepProps) {
  const calendarRef = React.useRef<HTMLDivElement>(null);

  const handleFocusCalendar = () => {
    calendarRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  return (
    <div className="space-y-6">
      {/* Selected Doctor Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-muted/25 p-4 sm:flex-row sm:items-center sm:justify-between">
        <BookingDoctorSummary
          name={doctor.fullName}
          departmentName={doctor.department.name}
          profileImage={doctor.profileImage}
          qualifications={doctor.qualifications}
          clinicName={doctor.clinic.name}
          clinicCity={doctor.clinic.city}
          isVerified={doctor.isVerified}
        />

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm" className="gap-1 bg-card">
            <Link href={ROUTE_HELPERS.doctorDetails(doctor.id)}>
              <span>View Profile</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm" className="text-primary">
            <Link href={PUBLIC_ROUTES.DOCTORS}>Change Doctor</Link>
          </Button>
        </div>
      </div>

      {/* Conflict or Stale Slot Notice */}
      {conflictNotice ? (
        <BookingConflictAlert
          message={conflictNotice}
          preservedNotesHint={preservedNotesHint}
          onRefreshSlots={onRetrySlots}
          isRefreshing={isFetchingSlots}
        />
      ) : null}

      {/* Consultation Mode */}
      <div className="space-y-3">
        <ConsultationModeSelector
          supportedModes={doctor.consultationModes}
          selectedMode={selectedMode}
          onSelectMode={onSelectMode}
        />

        <ConsultationLocation
          mode={selectedMode}
          clinicName={selectedSlot?.clinicName ?? doctor.clinic.name}
          clinicAddress={selectedSlot?.clinicAddress ?? doctor.clinic.address}
          clinicCity={doctor.clinic.city}
        />
      </div>

      {/* Calendar + Available Time Slots */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-start">
        <div ref={calendarRef}>
          <AppointmentCalendar
            selectedDate={selectedDate}
            onSelectDate={onSelectDate}
            onMonthChange={onMonthChange}
            availableDates={availableDates}
            unavailableDates={unavailableDates}
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={onRetrySlots}
              disabled={isFetchingSlots}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-primary disabled:opacity-50"
            >
              <RefreshCw
                className={`size-3 ${isFetchingSlots ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Refresh availability</span>
            </button>
          </div>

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
        </div>
      </div>

      {slotError ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive-border bg-destructive-subtle px-4 py-2.5 text-xs font-medium text-destructive"
        >
          {slotError}
        </p>
      ) : null}
    </div>
  );
}
