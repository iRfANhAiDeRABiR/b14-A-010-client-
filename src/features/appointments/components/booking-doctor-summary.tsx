import { BadgeCheck, Building2 } from "lucide-react";

import { DoctorImage } from "@/components/doctors/doctor-image";

export interface BookingDoctorSummaryProps {
  name: string;
  departmentName?: string;
  profileImage?: string | null;
  qualifications?: readonly string[];
  clinicName?: string | null;
  clinicCity?: string | null;
  isVerified?: boolean;
}

export function BookingDoctorSummary({
  name,
  departmentName,
  profileImage,
  qualifications,
  clinicName,
  clinicCity,
  isVerified = false,
}: BookingDoctorSummaryProps) {
  const qualText = qualifications?.filter(Boolean).join(", ");
  const clinicLine =
    clinicName && clinicCity
      ? `${clinicName}, ${clinicCity}`
      : (clinicName ?? clinicCity ?? null);

  return (
    <div className="flex items-start gap-3.5">
      <div className="size-14 shrink-0 overflow-hidden rounded-xl border border-border/80 bg-muted">
        <DoctorImage
          src={profileImage ?? null}
          alt={`Portrait of ${name}`}
          name={name}
          className="aspect-square"
        />
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="truncate font-heading text-sm font-bold text-foreground sm:text-base">
            {name}
          </h3>
          {isVerified ? (
            <BadgeCheck
              aria-label="Verified specialist"
              className="size-4 shrink-0 text-primary"
            />
          ) : null}
        </div>

        {departmentName ? (
          <p className="text-xs font-semibold text-primary">{departmentName}</p>
        ) : null}

        {qualText ? (
          <p className="truncate text-xs text-muted-foreground">{qualText}</p>
        ) : null}

        {clinicLine ? (
          <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
            <Building2 className="size-3 shrink-0 text-primary/80" aria-hidden="true" />
            <span className="truncate">{clinicLine}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
