"use client";

import { MessageSquareHeart } from "lucide-react";

import { TestimonialSlider } from "@/components/home/testimonial-slider";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useTestimonials } from "@/features/homepage/hooks/use-testimonials";

export function TestimonialsSection() {
  const { testimonials, isDemoPreview, isPending, isError, refetch } =
    useTestimonials();

  return (
    <section
      aria-labelledby="patient-testimonials-heading"
      className="bg-background py-14 sm:py-16 lg:py-24"
    >
      <Container className="space-y-8 sm:space-y-10">
        <div className="space-y-3">
          {isDemoPreview ? (
            <Badge
              variant="outline"
              className="border-warning-border bg-warning-subtle text-warning"
            >
              Development Preview Data
            </Badge>
          ) : null}

          <SectionHeading
            titleId="patient-testimonials-heading"
            eyebrow="Patient Stories"
            title="What Our Patients Say"
            description="Discover how patients use CareSync to find specialists, manage appointments, and access healthcare services."
          />
        </div>

        {isPending ? (
          <div
            aria-label="Loading patient testimonials"
            aria-busy="true"
            className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={`testimonial-skeleton-${index}`}
                className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-card p-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Skeleton className="size-9 rounded-xl" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-11/12" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
                <div className="flex items-center gap-3 border-t border-border/70 pt-4">
                  <Skeleton className="size-9 rounded-full" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            title="Unable to load patient testimonials"
            message="We couldn't load this information. Please try again."
            onRetry={() => {
              void refetch();
            }}
            retryLabel="Try again"
          />
        ) : testimonials.length === 0 ? (
          <EmptyState
            icon={MessageSquareHeart}
            title="No patient reviews have been published yet."
            description="Verified feedback from completed CareSync consultations will appear here once patients share their experience."
            compact
          />
        ) : (
          <TestimonialSlider testimonials={testimonials} />
        )}
      </Container>
    </section>
  );
}
