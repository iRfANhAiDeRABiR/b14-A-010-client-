"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { toast } from "sonner";

import { formatDoctorFee } from "@/components/doctors/doctor-display.utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ROUTE_HELPERS } from "@/constants/routes";
import {
  AppointmentBookingPanel,
  type AppointmentBookingPanelProps,
} from "@/features/appointments/components/appointment-sidebar";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { buildLoginRedirectUrl } from "@/features/auth/utils/auth.utils";
import { formatCurrency, formatTime } from "@/utils";

export interface MobileBookingBarProps {
  panelProps: AppointmentBookingPanelProps;
}

export function MobileBookingBar({ panelProps }: MobileBookingBarProps) {
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const { user, isAuthenticated } = useAuth();

  const { doctor, selectedSlot } = panelProps;
  const isPatient = user?.role === "patient";
  const isNonPatientAuthenticated = isAuthenticated && !isPatient;

  const baseFee = formatDoctorFee(
    doctor.consultationFee,
    doctor.feeVariesBySlot
  );
  const feeDisplay = selectedSlot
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

  return (
    <>
      {!sheetOpen ? (
        <div
          aria-label="Quick booking bar"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg backdrop-blur-md lg:hidden"
        >
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                {selectedSlot
                  ? `${selectedSlot.consultationMode} · ${formatTime(selectedSlot.startAt)}`
                  : "Consultation Fee"}
              </p>
              <p className="truncate text-lg font-bold tracking-tight text-foreground">
                {feeDisplay}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {selectedSlot ? (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSheetOpen(true)}
                    className="h-10"
                  >
                    Change
                  </Button>

                  {isNonPatientAuthenticated ? (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={handleRestrictedContinue}
                      className="h-10 px-4 font-semibold"
                    >
                      <span>Continue Booking</span>
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                  ) : (
                    <Button asChild className="h-10 px-4 font-semibold">
                      <Link href={isPatient ? bookingTarget! : guestLoginHref!}>
                        <span>Continue Booking</span>
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  )}
                </>
              ) : (
                <Button
                  type="button"
                  onClick={() => setSheetOpen(true)}
                  className="h-10 px-5 font-semibold"
                >
                  <CalendarDays className="size-4" aria-hidden="true" />
                  <span>Book Now</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      ) : null}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="bottom"
          className="flex max-h-[88vh] flex-col gap-0 rounded-t-2xl p-0"
        >
          <SheetHeader className="border-b border-border px-5 py-3.5 pr-12">
            <SheetTitle className="text-base font-semibold">
              Schedule with {doctor.fullName}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Choose consultation mode, date, and an open time slot.
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-5 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <AppointmentBookingPanel
              {...panelProps}
              onAfterNavigate={() => setSheetOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
