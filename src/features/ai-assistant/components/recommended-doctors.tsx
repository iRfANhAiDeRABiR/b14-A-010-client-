import Link from "next/link";
import { ArrowRight, Stethoscope } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { AIRecommendedDoctorCard } from "@/features/ai-assistant/components/ai-recommended-doctor-card";
import type {
  RecommendedDepartment,
  RecommendedDoctor,
} from "@/features/ai-assistant/types/ai-chat.types";

export interface RecommendedDoctorsProps {
  doctors: readonly RecommendedDoctor[];
  recommendedDepartment?: RecommendedDepartment | null;
}

export function RecommendedDoctors({
  doctors,
  recommendedDepartment,
}: RecommendedDoctorsProps) {
  const viewAllHref = recommendedDepartment
    ? ROUTE_HELPERS.doctorsByDepartment(recommendedDepartment.name)
    : PUBLIC_ROUTES.DOCTORS;

  if (doctors.length === 0) {
    if (!recommendedDepartment) {
      return null;
    }

    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/20 p-4 text-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <Stethoscope
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <p className="leading-relaxed text-muted-foreground">
              Explore all verified {recommendedDepartment.name} doctors and
              open slots in the specialist directory.
            </p>
          </div>
          <Button asChild size="sm" variant="outline" className="shrink-0">
            <Link href={viewAllHref}>
              <span>View All Specialists</span>
              <ArrowRight className="ml-1.5 size-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-foreground">
          Suggested CareSync Specialists
        </p>
        <Link
          href={viewAllHref}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          <span>View All Specialists</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {doctors.slice(0, 3).map((doc) => (
          <AIRecommendedDoctorCard key={doc.id} doctor={doc} />
        ))}
      </div>
    </div>
  );
}
