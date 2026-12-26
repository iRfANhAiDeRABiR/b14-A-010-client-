"use client";

import Image from "next/image";
import { BadgeCheck, Video } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

export function HeroVisual() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.55, delay: 0.15, ease: "easeOut" }
      }
      className="relative mx-auto w-full max-w-[440px] lg:mx-0 lg:ml-auto lg:max-w-[460px]"
    >
      {/* Subtle tonal frame accent */}
      <div
        aria-hidden="true"
        className="absolute -inset-2.5 rounded-[28px] border border-primary/15 bg-hero-tint/60 dark:border-primary/20 dark:bg-surface-elevated/40"
      />

      {/* Primary Hero Healthcare & Telehealth Visual */}
      <div className="relative aspect-[4/4.35] w-full overflow-hidden rounded-[22px] border border-border bg-card shadow-lg sm:aspect-[4/4.5]">
        <Image
          src="/images/hero/hero-healthcare.jpg"
          alt="Modern CareSync telehealth desk featuring a brushed silver and teal stethoscope beside a digital tablet displaying a live heartbeat waveform"
          fill
          priority
          sizes="(min-width: 1280px) 460px, (min-width: 1024px) 42vw, (min-width: 640px) 440px, 92vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-navy/35 to-transparent dark:from-navy/55"
        />
      </div>

      {/* Supporting Trust Element 1 — Positioned safely at bottom-left, never covering face */}
      <div className="absolute -bottom-4 left-4 hidden items-center gap-2.5 rounded-xl border border-border bg-card/95 px-3.5 py-2.5 shadow-md backdrop-blur-xs sm:flex">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
          <BadgeCheck className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold text-foreground">
            Verified Specialists
          </p>
          <p className="text-[11px] text-muted-foreground">
            Credential-reviewed physicians
          </p>
        </div>
      </div>

      {/* Supporting Trust Element 2 — Subtle restrained float on desktop only */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : { y: [0, -4, 0] }
        }
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
        }
        className="absolute right-4 -bottom-4 hidden items-center gap-2 rounded-xl border border-border bg-card/95 px-3.5 py-2.5 shadow-md backdrop-blur-xs md:flex"
      >
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-info-subtle text-info">
          <Video className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold text-foreground">
            Telehealth Ready
          </p>
          <p className="text-[11px] text-muted-foreground">
            Online &amp; clinic visits
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
