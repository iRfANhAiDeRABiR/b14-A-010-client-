"use client";

import * as React from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SOCIAL_LINKS } from "@/constants/navigation";
import { cn } from "@/lib/utils";
import type { SocialPlatform } from "@/types";

function SocialBrandIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case "x":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="size-4"
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "facebook":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="size-4"
          aria-hidden="true"
        >
          <path d="M13.5 21v-8.2h2.76l.41-3.2H13.5V7.56c0-.93.26-1.56 1.59-1.56h1.7V3.14A22.8 22.8 0 0 0 14.3 3c-2.46 0-4.15 1.5-4.15 4.26v2.34H7.35v3.2h2.8V21h3.35z" />
        </svg>
      );
    case "instagram":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "linkedin":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="size-4"
          aria-hidden="true"
        >
          <path d="M6.94 8.5H3.56V19.5h3.38V8.5zM5.25 3a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92zM20.44 13.02c0-3.16-1.69-4.63-3.94-4.63-1.82 0-2.63 1-3.08 1.7V8.5h-3.38c.04.96 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.9.26-.66.86-1.34 1.87-1.34 1.32 0 1.85 1 1.85 2.48v5.9h3.38l-.2-6.48z" />
        </svg>
      );
  }
}

export interface SocialLinksProps {
  className?: string;
}

const ICON_TILE_BASE =
  "inline-flex size-10 items-center justify-center rounded-lg border border-footer-border bg-footer-surface text-footer-muted transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-footer-accent/50";

export function SocialLinks({ className }: SocialLinksProps) {
  return (
    <div
      aria-label="CareSync social media"
      className={cn("flex flex-wrap items-center gap-2.5", className)}
    >
      {SOCIAL_LINKS.map((item) => {
        if (item.href) {
          return (
            <Tooltip key={item.platform}>
              <TooltipTrigger asChild>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className={cn(
                    ICON_TILE_BASE,
                    "hover:border-footer-accent/60 hover:bg-footer-accent/15 hover:text-footer-accent"
                  )}
                >
                  <SocialBrandIcon platform={item.platform} />
                </a>
              </TooltipTrigger>
              <TooltipContent side="top">{item.label}</TooltipContent>
            </Tooltip>
          );
        }

        return (
          <Tooltip key={item.platform}>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-disabled="true"
                aria-label={`${item.label} (profile URL coming soon)`}
                onClick={(event) => event.preventDefault()}
                className={cn(
                  ICON_TILE_BASE,
                  "cursor-default opacity-80 hover:border-footer-accent/40 hover:text-footer-foreground"
                )}
              >
                <SocialBrandIcon platform={item.platform} />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">
              {item.label} — link pending configuration
            </TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}
