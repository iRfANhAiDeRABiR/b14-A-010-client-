import { Building2, MapPin, Video } from "lucide-react";

import type { ConsultationMode } from "@/types";

export interface ConsultationLocationProps {
  mode: ConsultationMode;
  clinicName?: string | null;
  clinicAddress?: string | null;
  clinicCity?: string | null;
}

export function ConsultationLocation({
  mode,
  clinicName,
  clinicAddress,
  clinicCity,
}: ConsultationLocationProps) {
  if (mode === "Online") {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-accent/45 p-3.5 text-xs leading-relaxed">
        <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-card text-primary shadow-2xs">
          <Video className="size-4" aria-hidden="true" />
        </span>
        <div className="space-y-0.5">
          <p className="font-semibold text-foreground">
            Online Video Consultation
          </p>
          <p className="text-muted-foreground">
            Consultation access will become available through your confirmed
            CareSync appointment once payment is completed.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/30 p-3.5 text-xs leading-relaxed">
      <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-card text-primary shadow-2xs">
        <Building2 className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 space-y-0.5">
        <p className="font-semibold text-foreground">
          {clinicName || "In-Person Clinic Visit"}
        </p>
        {clinicAddress || clinicCity ? (
          <p className="flex items-center gap-1 text-muted-foreground">
            <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span className="truncate">
              {clinicAddress || clinicCity}
            </span>
          </p>
        ) : (
          <p className="text-muted-foreground">
            Visit the specialist at the listed medical center at your scheduled
            appointment time.
          </p>
        )}
      </div>
    </div>
  );
}
