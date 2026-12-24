"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Stethoscope } from "lucide-react";

import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { AppointmentSidebar } from "@/features/appointments/components/appointment-sidebar";
import { MobileBookingBar } from "@/features/appointments/components/mobile-booking-bar";
import {
  useDoctorAvailability,
  useDoctorMonthlyAvailability,
} from "@/features/appointments/hooks/use-doctor-availability";
import type { AppointmentSlot } from "@/features/appointments/types/availability.types";
import {
  getDhakaTodayDateString,
  getMonthStringFromDate,
  isSlotSelectable,
} from "@/features/appointments/utils/availability.utils";
import { DoctorBiography } from "@/features/doctors/components/doctor-biography";
import { DoctorClinicInfo } from "@/features/doctors/components/doctor-clinic-info";
import { DoctorExperience } from "@/features/doctors/components/doctor-experience";
import { DoctorProfileHeader } from "@/features/doctors/components/doctor-profile-header";
import { DoctorProfileSkeleton } from "@/features/doctors/components/doctor-profile-skeleton";
import { DoctorQualifications } from "@/features/doctors/components/doctor-qualifications";
import { DoctorReviews } from "@/features/doctors/components/doctor-reviews";
import { DoctorSpecialties } from "@/features/doctors/components/doctor-specialties";
import { RelatedDoctors } from "@/features/doctors/components/related-doctors";
import { useDoctorDetails } from "@/features/doctors/hooks/use-doctor-details";
import type { ConsultationMode } from "@/types";

export interface DoctorProfileViewProps {
  doctorId: string;
}

export function DoctorProfileView({ doctorId }: DoctorProfileViewProps) {
  const { doctor, isPending, isError, isNotFound, isDemoPreview, refetch } =
    useDoctorDetails(doctorId);

  const todayDhaka = React.useMemo(() => getDhakaTodayDateString(), []);

  const [selectedModeOverride, setSelectedModeOverride] =
    React.useState<ConsultationMode | null>(null);
  const [selectedDate, setSelectedDate] = React.useState<string>(todayDhaka);
  const [displayMonth, setDisplayMonth] = React.useState<string>(() =>
    getMonthStringFromDate(todayDhaka)
  );
  const [selectedSlotId, setSelectedSlotId] = React.useState<string | null>(
    null
  );

  // Derive a valid consultation mode supported by the loaded doctor
  const supportedModes = doctor?.consultationModes ?? [];
  const selectedMode: ConsultationMode =
    selectedModeOverride && supportedModes.includes(selectedModeOverride)
      ? selectedModeOverride
      : (supportedModes[0] ?? "In-Person");

  const {
    slots,
    nextAvailableDate,
    isPending: isLoadingSlots,
    isFetching: isFetchingSlots,
    isError: isErrorSlots,
    refetch: refetchSlots,
  } = useDoctorAvailability({
    doctorId: doctor?.id,
    date: selectedDate,
    mode: selectedMode,
    enabled: Boolean(doctor),
  });

  const { availableDates, unavailableDates } = useDoctorMonthlyAvailability({
    doctorId: doctor?.id,
    month: displayMonth,
    mode: selectedMode,
    enabled: Boolean(doctor),
  });

  // Always validate the selected slot against the freshest slot list to prevent stale bookings
  const effectiveSelectedSlot = React.useMemo<AppointmentSlot | null>(() => {
    if (!selectedSlotId) {
      return null;
    }
    const found = slots.find((slot) => slot.id === selectedSlotId);
    if (!found || !isSlotSelectable(found)) {
      return null;
    }
    return found;
  }, [selectedSlotId, slots]);

  const staleSlotNotice =
    selectedSlotId !== null &&
    !isLoadingSlots &&
    !isFetchingSlots &&
    !isErrorSlots &&
    effectiveSelectedSlot === null
      ? "The previously selected time slot is no longer available. Please choose another open slot."
      : null;

  const handleSelectMode = React.useCallback((nextMode: ConsultationMode) => {
    setSelectedModeOverride(nextMode);
    setSelectedSlotId(null);
  }, []);

  const handleSelectDate = React.useCallback((nextDate: string) => {
    setSelectedDate(nextDate);
    setDisplayMonth(getMonthStringFromDate(nextDate));
    setSelectedSlotId(null);
  }, []);

  const handleSelectSlot = React.useCallback((slot: AppointmentSlot) => {
    setSelectedSlotId(slot.id);
  }, []);

  if (isPending) {
    return <DoctorProfileSkeleton />;
  }

  if (isNotFound) {
    return (
      <Container className="py-16 sm:py-24">
        <EmptyState
          icon={Stethoscope}
          title="Specialist unavailable"
          description="This specialist profile could not be found or is currently unavailable."
          action={
            <>
              <Button asChild>
                <Link href={PUBLIC_ROUTES.DOCTORS}>Browse Specialists</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href={PUBLIC_ROUTES.HOME}>
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  <span>Return Home</span>
                </Link>
              </Button>
            </>
          }
        />
      </Container>
    );
  }

  if (isError || !doctor) {
    return (
      <Container className="py-16 sm:py-24">
        <ErrorState
          title="Unable to load specialist profile"
          message="We couldn't load this specialist's details right now. Please try again."
          onRetry={() => {
            void refetch();
          }}
          retryLabel="Try again"
          homeHref={PUBLIC_ROUTES.DOCTORS}
          homeLabel="Browse Specialists"
        />
      </Container>
    );
  }

  const bookingPanelProps = {
    doctor,
    selectedMode,
    onSelectMode: handleSelectMode,
    selectedDate,
    onSelectDate: handleSelectDate,
    onMonthChange: setDisplayMonth,
    availableDates,
    unavailableDates,
    slots,
    selectedSlot: effectiveSelectedSlot,
    onSelectSlot: handleSelectSlot,
    isLoadingSlots,
    isErrorSlots,
    onRetrySlots: () => {
      void refetchSlots();
    },
    nextAvailableDate,
    staleSlotNotice,
  };

  return (
    <div className="pb-28 lg:pb-20">
      <DoctorProfileHeader doctor={doctor} isDemoPreview={isDemoPreview} />

      <Container className="mt-8 space-y-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.85fr)_minmax(340px,1fr)] lg:items-start">
          {/* Left Main Content (64–68%) */}
          <div className="min-w-0 space-y-6">
            <DoctorBiography
              biography={doctor.biography}
              clinicalInterests={doctor.clinicalInterests}
            />

            <DoctorQualifications
              qualifications={doctor.qualifications}
              education={doctor.education}
              registrationNumber={doctor.registrationNumber}
            />

            <DoctorExperience
              experienceYears={doctor.experience}
              experienceHistory={doctor.experienceHistory}
            />

            <DoctorSpecialties
              department={doctor.department}
              conditions={doctor.medicalConditions ?? doctor.conditions}
            />

            <DoctorClinicInfo
              clinic={doctor.clinic}
              additionalClinics={doctor.additionalClinics}
            />

            <DoctorReviews
              doctorId={doctor.id}
              averageRating={doctor.averageRating}
              totalReviews={doctor.totalReviews}
            />
          </div>

          {/* Right Appointment Booking Sidebar (32–36%) */}
          <AppointmentSidebar {...bookingPanelProps} />
        </div>

        {/* Related Specialists */}
        <RelatedDoctors
          doctorId={doctor.id}
          departmentName={doctor.department.name}
        />
      </Container>

      {/* Mobile Quick Booking Bottom Bar & Sheet sharing identical state */}
      <MobileBookingBar panelProps={bookingPanelProps} />
    </div>
  );
}
