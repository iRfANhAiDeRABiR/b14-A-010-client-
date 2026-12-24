"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useReducedMotion } from "motion/react";

import { TestimonialCard } from "@/components/home/testimonial-card";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import type { PublicTestimonial } from "@/features/homepage/types/homepage.types";
import { cn } from "@/lib/utils";

const AUTOPLAY_INTERVAL_MS = 6000;

export interface TestimonialSliderProps {
  testimonials: readonly PublicTestimonial[];
  className?: string;
}

export function TestimonialSlider({
  testimonials,
  className,
}: TestimonialSliderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [api, setApi] = React.useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [snapCount, setSnapCount] = React.useState(0);
  const [canScrollPrev, setCanScrollPrev] = React.useState(false);
  const [canScrollNext, setCanScrollNext] = React.useState(false);

  const [isAutoplayActive, setIsAutoplayActive] = React.useState(true);
  const [isInteractionPaused, setIsInteractionPaused] = React.useState(false);

  const hasMultipleSlides = snapCount > 1;
  const shouldLoop = testimonials.length > 3;

  React.useEffect(() => {
    if (!api) {
      return;
    }

    const syncCarouselState = () => {
      setSelectedIndex(api.selectedScrollSnap());
      setSnapCount(api.scrollSnapList().length);
      setCanScrollPrev(api.canScrollPrev());
      setCanScrollNext(api.canScrollNext());
    };

    syncCarouselState();
    api.on("select", syncCarouselState);
    api.on("reInit", syncCarouselState);

    return () => {
      api.off("select", syncCarouselState);
      api.off("reInit", syncCarouselState);
    };
  }, [api]);

  React.useEffect(() => {
    if (
      !api ||
      prefersReducedMotion ||
      !isAutoplayActive ||
      isInteractionPaused ||
      !hasMultipleSlides
    ) {
      return;
    }

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "hidden") {
        return;
      }

      if (api.canScrollNext()) {
        api.scrollNext();
      } else {
        api.scrollTo(0);
      }
    }, AUTOPLAY_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [
    api,
    prefersReducedMotion,
    isAutoplayActive,
    isInteractionPaused,
    hasMultipleSlides,
  ]);

  const handleManualPrev = () => {
    setIsAutoplayActive(false);
    api?.scrollPrev();
  };

  const handleManualNext = () => {
    setIsAutoplayActive(false);
    api?.scrollNext();
  };

  const handleSelectSnap = (index: number) => {
    setIsAutoplayActive(false);
    api?.scrollTo(index);
  };

  return (
    <div
      className={cn("space-y-6", className)}
      onMouseEnter={() => setIsInteractionPaused(true)}
      onMouseLeave={() => setIsInteractionPaused(false)}
      onFocusCapture={() => setIsInteractionPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsInteractionPaused(false);
        }
      }}
    >
      <Carousel
        setApi={setApi}
        opts={{
          align: "start",
          loop: shouldLoop,
        }}
        aria-label="Patient testimonials carousel"
        className="w-full"
      >
        <CarouselContent className="-ml-5">
          {testimonials.map((testimonial) => (
            <CarouselItem
              key={testimonial.id}
              className={cn(
                "pl-5",
                testimonials.length === 1
                  ? "basis-full md:basis-2/3 lg:basis-1/2"
                  : testimonials.length === 2
                    ? "basis-full md:basis-1/2"
                    : "basis-full md:basis-1/2 lg:basis-1/3"
              )}
            >
              <TestimonialCard testimonial={testimonial} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {hasMultipleSlides ? (
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Pagination Dots */}
          <div
            role="tablist"
            aria-label="Testimonial slides"
            className="flex items-center gap-2"
          >
            {Array.from({ length: snapCount }).map((_, index) => {
              const isSelected = index === selectedIndex;
              return (
                <button
                  key={`testimonial-dot-${index}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`Go to testimonial slide ${index + 1}`}
                  onClick={() => handleSelectSnap(index)}
                  className={cn(
                    "h-2.5 rounded-full transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "w-7 bg-primary"
                      : "w-2.5 bg-border hover:bg-muted-foreground/50"
                  )}
                />
              );
            })}
          </div>

          {/* Prev / Next / Autoplay Pause Controls */}
          <div className="flex items-center gap-2">
            {!prefersReducedMotion ? (
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => setIsAutoplayActive((prev) => !prev)}
                aria-label={
                  isAutoplayActive
                    ? "Pause testimonial slider"
                    : "Resume testimonial slider"
                }
                aria-pressed={!isAutoplayActive}
                className="rounded-full"
              >
                {isAutoplayActive ? (
                  <Pause className="size-3.5" aria-hidden="true" />
                ) : (
                  <Play className="size-3.5" aria-hidden="true" />
                )}
              </Button>
            ) : null}

            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={handleManualPrev}
              disabled={!canScrollPrev && !shouldLoop}
              aria-label="Previous testimonial"
              className="rounded-full"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={handleManualNext}
              disabled={!canScrollNext && !shouldLoop}
              aria-label="Next testimonial"
              className="rounded-full"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
