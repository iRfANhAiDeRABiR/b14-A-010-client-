"use client";

import {
  CalendarCheck2,
  CreditCard,
  SearchCheck,
  Video,
  type LucideIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { WorkflowConnector } from "@/components/home/workflow-connector";
import type {
  BookingWorkflowStep,
  WorkflowStepIconKey,
} from "@/constants/workflow";
import { cn } from "@/lib/utils";

const WORKFLOW_ICONS: Record<WorkflowStepIconKey, LucideIcon> = {
  search: SearchCheck,
  calendar: CalendarCheck2,
  "credit-card": CreditCard,
  video: Video,
};

export interface WorkflowStepProps {
  step: BookingWorkflowStep;
  index: number;
  isLast: boolean;
  className?: string;
}

export function WorkflowStep({
  step,
  index,
  isLast,
  className,
}: WorkflowStepProps) {
  const prefersReducedMotion = useReducedMotion();
  const Icon = WORKFLOW_ICONS[step.icon];
  const stepDelay = index * 0.12;

  return (
    <motion.li
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.38, delay: stepDelay, ease: "easeOut" }
      }
      className={cn(
        "relative flex gap-4 lg:flex-col lg:items-center lg:gap-0 lg:text-center",
        className
      )}
    >
      {/* Left rail on mobile / Icon header on desktop */}
      <div className="relative flex flex-col items-center lg:w-full">
        <div className="relative flex w-full items-center justify-center">
          <div className="group relative z-10 flex size-16 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-card text-primary shadow-xs transition-transform duration-200 hover:-translate-y-0.5 sm:size-[76px]">
            <div className="flex size-12 items-center justify-center rounded-xl bg-accent text-primary sm:size-14">
              <Icon className="size-6 sm:size-7" aria-hidden="true" />
            </div>

            <span className="absolute -top-2 -right-2 inline-flex size-6 items-center justify-center rounded-full border border-primary/25 bg-primary text-[11px] font-bold text-primary-foreground shadow-2xs">
              {step.number}
            </span>
          </div>

          {/* Desktop horizontal connector aligned precisely with icon center */}
          {!isLast ? (
            <WorkflowConnector
              orientation="horizontal"
              delay={stepDelay + 0.12}
              className="absolute top-1/2 left-[calc(50%+48px)] w-[calc(100%-72px)] -translate-y-1/2"
            />
          ) : null}
        </div>

        {/* Mobile vertical timeline connector */}
        {!isLast ? (
          <WorkflowConnector
            orientation="vertical"
            delay={stepDelay + 0.1}
            className="mt-2 lg:hidden"
          />
        ) : null}
      </div>

      {/* Text Content */}
      <div className="min-w-0 flex-1 pb-6 lg:mt-6 lg:max-w-[240px] lg:pb-0">
        <h3 className="font-heading text-lg font-semibold tracking-tight text-foreground">
          {step.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {step.shortDescription}
        </p>
      </div>
    </motion.li>
  );
}
