"use client";

import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

import { Button } from "@/components/ui/button";

const COLLAPSE_CHAR_THRESHOLD = 360;

export interface DoctorBiographyProps {
  biography?: string | null;
  clinicalInterests?: readonly string[];
}

export function DoctorBiography({
  biography,
  clinicalInterests = [],
}: DoctorBiographyProps) {
  const [expanded, setExpanded] = React.useState(false);

  const trimmed = biography?.trim() ?? "";
  if (!trimmed) {
    return null;
  }

  const paragraphs = trimmed
    ? trimmed
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  const isLong = trimmed.length > COLLAPSE_CHAR_THRESHOLD || paragraphs.length > 1;
  const displayedParagraphs =
    !isLong || expanded ? paragraphs : paragraphs.slice(0, 1);

  return (
    <section
      aria-labelledby="about-doctor-heading"
      className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-2xs"
    >
      <h2
        id="about-doctor-heading"
        className="font-heading text-xl font-semibold tracking-tight text-foreground"
      >
        About the Doctor
      </h2>

      {displayedParagraphs.length > 0 ? (
        <div className="space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
          {displayedParagraphs.map((paragraph, index) => (
            <p key={index} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>
      ) : null}

      {isLong ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="h-8 px-2 text-xs font-semibold text-primary hover:bg-accent hover:text-primary"
        >
          {expanded ? (
            <>
              <span>Show Less</span>
              <ChevronUp className="size-3.5" aria-hidden="true" />
            </>
          ) : (
            <>
              <span>Read More</span>
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </>
          )}
        </Button>
      ) : null}

      {clinicalInterests.length > 0 ? (
        <div className="space-y-2 border-t border-border/70 pt-4">
          <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Clinical Focus
          </h3>
          <p className="text-sm text-foreground/90">
            {clinicalInterests.join(" · ")}
          </p>
        </div>
      ) : null}
    </section>
  );
}
