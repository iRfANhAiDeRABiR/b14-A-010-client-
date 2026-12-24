"use client";

import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface WorkflowConnectorProps {
  orientation: "horizontal" | "vertical";
  delay?: number;
  className?: string;
}

export function WorkflowConnector({
  orientation,
  delay = 0,
  className,
}: WorkflowConnectorProps) {
  const prefersReducedMotion = useReducedMotion();

  if (orientation === "vertical") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "mx-auto flex h-10 w-px items-center justify-center",
          className
        )}
      >
        <svg
          viewBox="0 0 2 40"
          fill="none"
          className="h-full w-0.5 text-primary/35"
        >
          <motion.line
            x1="1"
            y1="0"
            x2="1"
            y2="40"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="4 4"
            initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.4, delay, ease: "easeOut" }
            }
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none hidden lg:block",
        className
      )}
    >
      <svg
        viewBox="0 0 120 16"
        fill="none"
        preserveAspectRatio="none"
        className="h-4 w-full text-primary/35"
      >
        <motion.path
          d="M2 8H114"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="5 5"
          initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.3 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.45, delay, ease: "easeOut" }
          }
        />
        <motion.path
          d="M110 3.5L116.5 8L110 12.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.25, delay: delay + 0.3 }
          }
        />
      </svg>
    </div>
  );
}
