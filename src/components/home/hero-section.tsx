"use client";

import * as React from "react";

import { HeroContent } from "@/components/home/hero-content";
import { HeroSearch } from "@/components/home/hero-search";
import { HeroVisual } from "@/components/home/hero-visual";
import { PopularSpecialties } from "@/components/home/popular-specialties";
import { Container } from "@/components/shared/container";

export function HeroSection() {
  const specialtyInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleFocusSearch = () => {
    const input = specialtyInputRef.current;
    if (!input) {
      return;
    }

    input.scrollIntoView({ behavior: "smooth", block: "center" });
    input.focus({ preventScroll: true });
  };

  return (
    <section
      aria-label="Find specialists and book healthcare appointments"
      className="relative overflow-x-clip border-b border-border/60 bg-gradient-to-b from-hero-bg via-hero-bg/45 to-background"
    >
      {/* Restrained subtle clinical accent line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent"
      />

      <Container className="py-10 sm:py-14 lg:py-16 xl:py-20">
        {/*
          Mobile-first ordering:
          1. Hero Content
          2. Search Panel + Popular Specialties (prioritized before photo on mobile)
          3. Hero Medical Visual
          On desktop (lg+): 2-column top grid (Content left, Visual right) + Search Panel full width below.
        */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-x-10 lg:gap-y-10">
          <div className="order-1 lg:col-span-7">
            <HeroContent onFocusSearch={handleFocusSearch} />
          </div>

          <div className="order-3 pt-2 lg:order-2 lg:col-span-5 lg:pt-0">
            <HeroVisual />
          </div>

          <div className="order-2 space-y-3.5 lg:order-3 lg:col-span-12 lg:pt-2">
            <HeroSearch specialtyInputRef={specialtyInputRef} />
            <PopularSpecialties />
          </div>
        </div>
      </Container>
    </section>
  );
}
