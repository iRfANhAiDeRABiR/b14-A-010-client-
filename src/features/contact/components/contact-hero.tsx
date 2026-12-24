"use client";

import Link from "next/link";
import { ChevronRight, LifeBuoy } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Container } from "@/components/shared/container";
import { PUBLIC_ROUTES } from "@/constants/routes";

export function ContactHero() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="contact-hero-heading"
      className="border-b border-border/70 bg-hero-bg/80 py-9 sm:py-12"
    >
      <Container>
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.35, ease: "easeOut" }
          }
          className="max-w-3xl space-y-4"
        >
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
              <li>
                <Link
                  href={PUBLIC_ROUTES.HOME}
                  className="transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-muted-foreground/70">
                <ChevronRight className="size-3.5" />
              </li>
              <li>
                <span
                  aria-current="page"
                  className="font-medium text-foreground"
                >
                  Contact
                </span>
              </li>
            </ol>
          </nav>

          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/85 px-3 py-1 text-xs font-semibold text-primary shadow-2xs">
            <LifeBuoy className="size-3.5" aria-hidden="true" />
            <span>CareSync Support</span>
          </div>

          <h1
            id="contact-hero-heading"
            className="font-heading text-[clamp(2rem,3.6vw,3.125rem)] leading-[1.12] font-bold tracking-tight text-foreground"
          >
            How can we help you?
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Have a question about appointments, payments, specialist
            verification, or your account? Choose a support channel below or
            send our team a message.
          </p>
        </motion.div>
      </Container>
    </section>
  );
}
