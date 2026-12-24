import { BriefcaseMedical } from "lucide-react";

import type { DoctorExperienceItem } from "@/features/doctors/types/doctor.types";

export interface DoctorExperienceProps {
  experienceYears: number;
  experienceHistory?: readonly DoctorExperienceItem[];
}

export function DoctorExperience({
  experienceYears,
  experienceHistory = [],
}: DoctorExperienceProps) {
  if (experienceHistory.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="professional-experience-heading"
      className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-2xs"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="professional-experience-heading"
          className="font-heading text-xl font-semibold tracking-tight text-foreground"
        >
          Professional Experience
        </h2>
        {experienceYears > 0 ? (
          <span className="text-xs font-semibold text-primary">
            {experienceYears === 1
              ? "1 year total"
              : `${experienceYears} years total`}
          </span>
        ) : null}
      </div>

      <ol className="space-y-4">
        {experienceHistory.map((item, index) => {
          const dateRange =
            item.startYear !== undefined
              ? `${item.startYear} – ${item.endYear ?? "Present"}`
              : null;

          return (
            <li
              key={`${item.position}-${item.institution}-${index}`}
              className="flex items-start gap-3.5"
            >
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/50 text-primary">
                <BriefcaseMedical className="size-4" aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    {item.position}
                  </h3>
                  {dateRange ? (
                    <span className="text-xs font-medium text-muted-foreground">
                      {dateRange}
                    </span>
                  ) : null}
                </div>
                <p className="text-xs font-medium text-muted-foreground sm:text-sm">
                  {item.institution}
                  {item.department ? ` · ${item.department}` : ""}
                </p>
                {item.summary ? (
                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {item.summary}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
