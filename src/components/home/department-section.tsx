"use client";

import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { DepartmentCard } from "@/components/departments/department-card";
import { DepartmentCardSkeleton } from "@/components/departments/department-card-skeleton";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { useDepartments } from "@/features/departments/hooks/use-departments";

const SKELETON_COUNT = 6;

export function DepartmentSection() {
  const prefersReducedMotion = useReducedMotion();
  const { departments, isDemoPreview, isPending, isError, refetch } =
    useDepartments();

  return (
    <section
      aria-labelledby="browse-departments-heading"
      className="border-t border-border/60 bg-section-alt/65 py-14 sm:py-16 lg:py-24"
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
            titleId="browse-departments-heading"
            eyebrow="Explore Medical Care"
            title="Browse by Department"
            description="Explore medical specialties and find the right healthcare professional for your needs."
            action={
              <Button variant="ghost" asChild>
                <Link href={PUBLIC_ROUTES.CLINICS}>
                  <span>Explore Clinics &amp; Departments</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            }
          />
        </div>

        {isPending ? (
          <div
            aria-label="Loading medical departments"
            aria-busy="true"
            className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-5 md:grid-cols-3"
          >
            {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
              <DepartmentCardSkeleton key={`dept-skeleton-${index}`} />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            title="Unable to load departments"
            message="We couldn't load this information. Please try again."
            onRetry={() => {
              void refetch();
            }}
            retryLabel="Try again"
          />
        ) : departments.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="Medical departments are currently unavailable."
            description="You can still discover verified physicians directly through our specialist search."
            action={
              <Button variant="outline" asChild>
                <Link href={PUBLIC_ROUTES.DOCTORS}>
                  <span>Browse All Specialists</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-5 md:grid-cols-3">
            {departments.map((department, index) => (
              <motion.div
                key={department.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        duration: 0.32,
                        delay: Math.min(index * 0.055, 0.3),
                        ease: "easeOut",
                      }
                }
                className="h-full"
              >
                <DepartmentCard department={department} />
              </motion.div>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
