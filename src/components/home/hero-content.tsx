"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  HeartPulse,
  ShieldCheck,
  Video,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";

const TRUST_HIGHLIGHTS = [
  { icon: ShieldCheck, label: "Verified Specialists" },
  { icon: Video, label: "Online & In-Person Care" },
  { icon: CalendarCheck2, label: "Secure Booking" },
] as const;

export interface HeroContentProps {
  onFocusSearch?: () => void;
}

export function HeroContent({ onFocusSearch }: HeroContentProps) {
  const prefersReducedMotion = useReducedMotion();

  const itemMotion = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: "easeOut" as const },
        };

  return (
    <div className="space-y-6">
      <motion.div {...itemMotion(0)}>
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/90 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-primary shadow-2xs">
          <HeartPulse className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Smarter healthcare, made simple</span>
        </span>
      </motion.div>

      <motion.h1
        {...itemMotion(0.08)}
        className="font-heading text-[2.125rem] leading-[1.08] font-bold tracking-[-0.025em] text-navy sm:text-[2.75rem] lg:text-[3.25rem] xl:text-[3.75rem] dark:text-foreground"
      >
        Find the Right <span className="text-primary">Doctor</span>.{" "}
        <br className="hidden sm:inline" />
        Book Care with Confidence.
      </motion.h1>

      <motion.p
        {...itemMotion(0.16)}
        className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
      >
        Discover verified medical specialists, explore available appointment
        slots, and book online or in-person consultations with ease.
      </motion.p>

      <motion.div
        {...itemMotion(0.24)}
        className="flex flex-wrap items-center gap-3 pt-1"
      >
        <Button
          type="button"
          size="lg"
          onClick={onFocusSearch}
          className="h-12 px-6 text-sm font-semibold sm:text-base"
        >
          <span>Find a Specialist</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>

        <Button
          variant="outline"
          size="lg"
          asChild
          className="h-12 px-6 text-sm font-semibold sm:text-base"
        >
          <Link href={PUBLIC_ROUTES.HOW_IT_WORKS}>How It Works</Link>
        </Button>
      </motion.div>

      <motion.ul
        {...itemMotion(0.32)}
        aria-label="CareSync care highlights"
        className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-2 text-sm text-muted-foreground"
      >
        {TRUST_HIGHLIGHTS.map(({ icon: Icon, label }) => (
          <li key={label} className="inline-flex items-center gap-2">
            <Icon
              className="size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span className="font-medium text-foreground/85">{label}</span>
          </li>
        ))}
      </motion.ul>
    </div>
  );
}
