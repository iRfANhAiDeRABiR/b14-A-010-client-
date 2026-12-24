"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { BrandLogo } from "@/components/shared/brand-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";
import {
  AuthVisual,
  type AuthVisualProps,
} from "@/features/auth/components/auth-visual";

export interface AuthLayoutProps {
  visual: AuthVisualProps;
  title: string;
  description: string;
  children: React.ReactNode;
}

export function AuthLayout({
  visual,
  title,
  description,
  children,
}: AuthLayoutProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="flex min-h-dvh w-full flex-col bg-background lg:flex-row">
      <AuthVisual {...visual} />

      <div className="flex min-h-dvh flex-1 flex-col">
        {/* Top Utility Bar */}
        <header className="flex items-center justify-between gap-3 border-b border-border/60 bg-card/60 px-5 py-3.5 sm:px-8 lg:border-b-0 lg:bg-transparent lg:py-5">
          <div className="flex items-center gap-3">
            <BrandLogo
              size="sm"
              href={PUBLIC_ROUTES.HOME}
              className="lg:hidden"
            />
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="hidden text-muted-foreground hover:text-foreground lg:inline-flex"
            >
              <Link href={PUBLIC_ROUTES.HOME}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>Back to Home</span>
              </Link>
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="px-2.5 text-xs text-muted-foreground hover:text-foreground lg:hidden"
            >
              <Link href={PUBLIC_ROUTES.HOME}>
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>Home</span>
              </Link>
            </Button>
            <ThemeToggle className="size-10" />
          </div>
        </header>

        {/* Centered Scrollable Form Column */}
        <main
          id="main-content"
          className="flex flex-1 flex-col items-center justify-center px-5 py-8 sm:px-8 sm:py-10"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.25, ease: "easeOut" }
            }
            className="w-full max-w-[460px] space-y-7"
          >
            <div className="space-y-2">
              <h1 className="font-heading text-[clamp(1.625rem,3vw,2rem)] leading-tight font-bold tracking-tight text-foreground">
                {title}
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
                {description}
              </p>
            </div>

            {children}
          </motion.div>
        </main>

        {/* Privacy Footer Note */}
        <footer className="px-5 py-4 text-center sm:px-8">
          <p className="inline-flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Shield className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>
              Protected with secure session handling. Never share your password.
            </span>
          </p>
        </footer>
      </div>
    </div>
  );
}
