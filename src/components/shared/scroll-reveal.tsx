"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export type ScrollRevealVariant = "fade-up" | "fade-in" | "slide-left" | "slide-right";

export interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: ScrollRevealVariant;
  delay?: number;
  duration?: number;
  amount?: number;
  className?: string;
}

const INITIAL_OFFSETS: Record<
  ScrollRevealVariant,
  { opacity: number; x?: number; y?: number }
> = {
  "fade-up": { opacity: 0, y: 16 },
  "fade-in": { opacity: 0 },
  "slide-left": { opacity: 0, x: 18 },
  "slide-right": { opacity: 0, x: -18 },
};

export function ScrollReveal({
  children,
  variant = "fade-up",
  delay = 0,
  duration = 0.4,
  amount = 0.15,
  className,
}: ScrollRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={INITIAL_OFFSETS[variant]}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: "easeOut" }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
