"use client";

import Link from "next/link";
import { ArrowRight, Stethoscope } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { DoctorCard } from "@/components/doctors/doctor-card";
import { DoctorCardSkeleton } from "@/components/doctors/doctor-card-skeleton";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { useFeaturedDoctors } from "@/features/doctors/hooks/use-featured-doctors";

export interface FeaturedDoctorsProps {
  limit?: number;
}

export function FeaturedDoctors({ limit = 4 }: FeaturedDoctorsProps) {
  const prefersReducedMotion = useReducedMotion();
  const { doctors, isDemoPreview, isPending, isError, refetch } =
    useFeaturedDoctors({ limit });

  return (
    <section
      aria-labelledby="featured-specialists-heading"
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
            titleId="featured-specialists-heading"
            eyebrow="Meet Our Specialists"
            title="Featured Medical Specialists"
            description="Explore verified medical professionals across a range of specialties and find care that fits your needs."
            action={
              <Button variant="outline" asChild>
                <Link href={PUBLIC_ROUTES.DOCTORS}>
                  <span>View All Specialists</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            }
          />
        </div>

        {isPending ? (
          <div
            aria-label="Loading featured medical specialists"
            aria-busy="true"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4"
          >
            {Array.from({ length: limit }).map((_, index) => (
              <DoctorCardSkeleton key={`featured-skeleton-${index}`} />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            title="Unable to load featured specialists"
            message="We couldn't load this information. Please try again."
            onRetry={() => {
              void refetch();
            }}
            retryLabel="Try again"
          />
        ) : doctors.length === 0 ? (
          <EmptyState
            icon={Stethoscope}
            title="No featured specialists are available right now."
            description="Browse our complete specialist directory to explore available doctors, departments, and consultation schedules."
            action={
              <Button asChild>
                <Link href={PUBLIC_ROUTES.DOCTORS}>
                  <span>Browse All Specialists</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {doctors.map((doctor, index) => (
              <motion.div
                key={doctor.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        duration: 0.35,
                        delay: Math.min(index * 0.07, 0.28),
                        ease: "easeOut",
                      }
                }
                className="h-full"
              >
                <DoctorCard doctor={doctor} />
              </motion.div>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
