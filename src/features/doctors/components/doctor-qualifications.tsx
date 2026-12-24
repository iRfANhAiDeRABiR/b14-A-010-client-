import { Award, GraduationCap, ShieldCheck } from "lucide-react";

import type { DoctorEducationItem } from "@/features/doctors/types/doctor.types";

export interface DoctorQualificationsProps {
  qualifications: readonly string[];
  education?: readonly DoctorEducationItem[];
  registrationNumber?: string | null;
}

export function DoctorQualifications({
  qualifications,
  education = [],
  registrationNumber,
}: DoctorQualificationsProps) {
  const cleanQualifications = qualifications.filter(Boolean);
  const hasEducation = education.length > 0;
  const cleanReg = registrationNumber?.trim();

  if (!hasEducation && cleanQualifications.length === 0 && !cleanReg) {
    return null;
  }

  return (
    <section
      aria-labelledby="education-qualifications-heading"
      className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="education-qualifications-heading"
          className="font-heading text-xl font-semibold tracking-tight text-foreground"
        >
          Education &amp; Qualifications
        </h2>

        {cleanReg ? (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/45 px-3 py-1 text-xs font-medium text-foreground">
            <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
            <span>Reg. No: {cleanReg}</span>
          </span>
        ) : null}
      </div>

      {hasEducation ? (
        <ol className="divide-y divide-border/70">
          {education.map((item, index) => (
            <li
              key={`${item.degree}-${item.institution}-${index}`}
              className="flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0"
            >
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                <GraduationCap className="size-4" aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    {item.degree}
                    {item.specialization ? (
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        — {item.specialization}
                      </span>
                    ) : null}
                  </h3>
                  {item.year ? (
                    <span className="text-xs font-medium text-muted-foreground">
                      {item.year}
                    </span>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  {item.institution}
                </p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {cleanQualifications.map((degree) => (
            <li
              key={degree}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-sm font-medium text-foreground"
            >
              <Award className="size-3.5 text-primary" aria-hidden="true" />
              <span>{degree}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
