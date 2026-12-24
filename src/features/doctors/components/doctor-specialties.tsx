import Link from "next/link";
import { ArrowUpRight, Stethoscope } from "lucide-react";

import { ROUTE_HELPERS } from "@/constants/routes";
import type { DoctorDepartmentSummary } from "@/features/doctors/types/doctor.types";

export interface DoctorSpecialtiesProps {
  department: DoctorDepartmentSummary;
  conditions?: readonly string[];
}

export function DoctorSpecialties({
  department,
  conditions = [],
}: DoctorSpecialtiesProps) {
  const uniqueConditions = Array.from(
    new Set(conditions.map((c) => c.trim()).filter(Boolean))
  );

  return (
    <section
      aria-labelledby="specialties-practice-heading"
      className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-2xs"
    >
      <div className="space-y-1">
        <h2
          id="specialties-practice-heading"
          className="font-heading text-xl font-semibold tracking-tight text-foreground"
        >
          Specialties &amp; Areas of Practice
        </h2>
        <p className="text-xs text-muted-foreground">
          Select a department or area of practice to discover related specialists.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={ROUTE_HELPERS.doctorsByDepartment(department.name)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground transition-colors hover:border-primary hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Stethoscope className="size-3.5 text-primary" aria-hidden="true" />
          <span>{department.name}</span>
          <ArrowUpRight className="size-3.5 text-primary" aria-hidden="true" />
        </Link>

        {uniqueConditions.map((condition) => (
          <Link
            key={condition}
            href={ROUTE_HELPERS.doctorsByCondition(condition)}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/45 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span>{condition}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
