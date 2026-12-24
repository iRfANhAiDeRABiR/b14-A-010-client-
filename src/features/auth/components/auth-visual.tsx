"use client";

import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { BrandLogo } from "@/components/shared/brand-logo";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

export interface AuthVisualProps {
  imageSrc: string;
  imageAlt: string;
  heading: string;
  description: string;
  caption?: string;
  className?: string;
}

export function AuthVisual({
  imageSrc,
  imageAlt,
  heading,
  description,
  caption = "Verified medical specialists and secure appointment scheduling.",
  className,
}: AuthVisualProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <aside
      aria-label="CareSync platform overview"
      className={cn(
        "relative hidden overflow-hidden bg-navy lg:flex lg:w-[46%] lg:shrink-0 lg:flex-col lg:justify-between xl:w-[48%]",
        className
      )}
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0.85, scale: 1.02 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={
          prefersReducedMotion ? { duration: 0 } : { duration: 0.35, ease: "easeOut" }
        }
        className="absolute inset-0"
      >
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          sizes="(min-width: 1280px) 48vw, (min-width: 1024px) 46vw, 0px"
          className="object-cover object-center"
        />
      </motion.div>

      {/* Restrained editorial contrast scrim for text legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/50 to-navy/30"
      />

      {/* Top Brand Header */}
      <div className="relative z-10 p-8 xl:p-10">
        <BrandLogo variant="light" size="md" href={PUBLIC_ROUTES.HOME} />
      </div>

      {/* Bottom Clinical Copy */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          prefersReducedMotion ? { duration: 0 } : { duration: 0.3, ease: "easeOut" }
        }
        className="relative z-10 space-y-5 p-8 xl:p-10"
      >
        <div className="max-w-md space-y-3">
          <h2 className="font-heading text-3xl leading-[1.18] font-bold tracking-tight text-white xl:text-[2.125rem]">
            {heading}
          </h2>
          <p className="text-base leading-relaxed text-slate-200">
            {description}
          </p>
        </div>

        <div className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-navy/70 px-4 py-2.5 text-xs font-medium text-slate-100 backdrop-blur-xs">
          <ShieldCheck
            className="size-4 shrink-0 text-footer-accent"
            aria-hidden="true"
          />
          <span>{caption}</span>
        </div>
      </motion.div>
    </aside>
  );
}
