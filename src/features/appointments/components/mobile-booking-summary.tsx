"use client";

import * as React from "react";
import { ArrowRight, ChevronUp, Loader2 } from "lucide-react";

import { formatDoctorFee } from "@/components/doctors/doctor-display.utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { BookingPriceSummary } from "@/features/appointments/components/booking-price-summary";
import type { AppointmentSlot } from "@/features/appointments/types/availability.types";
import type { DoctorDetail } from "@/features/doctors/types/doctor.types";
import type { ConsultationMode } from "@/types";
import { formatCurrency } from "@/utils";

export interface MobileBookingSummaryProps {
  doctor: DoctorDetail;
  consultationMode: ConsultationMode;
  selectedDate: string;
  selectedSlot: AppointmentSlot | null;
  primaryLabel: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
}

export function MobileBookingSummary({
  doctor,
  consultationMode,
  selectedDate,
  selectedSlot,
  primaryLabel,
  onPrimary,
  primaryDisabled = false,
  primaryLoading = false,
}: MobileBookingSummaryProps) {
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const baseFee = formatDoctorFee(
    doctor.consultationFee,
    doctor.feeVariesBySlot
  );
  const feeLabel = selectedSlot
    ? formatCurrency(selectedSlot.consultationFee)
    : baseFee.label;

  return (
    <div
      aria-label="Mobile booking summary bar"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-lg backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="flex min-w-0 flex-col items-start rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                <span>Consultation Fee</span>
                <ChevronUp className="size-3 text-primary" aria-hidden="true" />
              </span>
              <span className="font-heading text-base font-bold text-foreground">
                {feeLabel}
              </span>
            </button>
          </SheetTrigger>

          <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Appointment Summary</SheetTitle>
              <SheetDescription>
                Review your selected specialist, consultation time, and fee.
              </SheetDescription>
            </SheetHeader>
            <div className="px-4 pb-6">
              <BookingPriceSummary
                doctor={doctor}
                consultationMode={consultationMode}
                selectedDate={selectedDate}
                selectedSlot={selectedSlot}
              />
            </div>
          </SheetContent>
        </Sheet>

        <Button
          type="button"
          size="default"
          disabled={primaryDisabled || primaryLoading}
          onClick={onPrimary}
          className="h-11 shrink-0 gap-1.5 px-5"
        >
          {primaryLoading ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>Reserving...</span>
            </>
          ) : (
            <>
              <span>{primaryLabel}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
