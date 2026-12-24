"use client";

import * as React from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";
import { getInitials } from "@/utils";

const TRUSTED_IMAGE_HOSTS = new Set([
  "i.ibb.co",
  "lh3.googleusercontent.com",
  "images.unsplash.com",
  "res.cloudinary.com",
]);

function isNextOptimizableSrc(src: string): boolean {
  if (src.startsWith("/")) {
    return true;
  }

  try {
    const parsed = new URL(src);
    return (
      parsed.protocol === "https:" && TRUSTED_IMAGE_HOSTS.has(parsed.hostname)
    );
  } catch {
    return false;
  }
}

function isSafeDisplaySrc(src: string): boolean {
  if (src.startsWith("/")) {
    return true;
  }

  try {
    const parsed = new URL(src);
    return (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      parsed.hostname.length > 0
    );
  } catch {
    return false;
  }
}

export interface DoctorImageProps {
  src: string | null | undefined;
  alt: string;
  name: string;
  priority?: boolean;
  className?: string;
}

export function DoctorImage({
  src,
  alt,
  name,
  priority = false,
  className,
}: DoctorImageProps) {
  const trimmedSrc = src?.trim() || "";
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);

  const canRenderImage =
    trimmedSrc.length > 0 &&
    isSafeDisplaySrc(trimmedSrc) &&
    failedSrc !== trimmedSrc;

  const initials = getInitials(name);

  return (
    <div
      className={cn(
        "relative aspect-[4/3] w-full overflow-hidden bg-muted",
        className
      )}
    >
      {canRenderImage ? (
        isNextOptimizableSrc(trimmedSrc) ? (
          <Image
            src={trimmedSrc}
            alt={alt}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 280px, (min-width: 768px) 340px, 92vw"
            onError={() => setFailedSrc(trimmedSrc)}
            className="object-cover object-top transition-transform duration-300 group-hover/doctor-card:scale-[1.03]"
          />
        ) : (
          // External non-whitelisted host rendered safely without wildcarding next.config
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={trimmedSrc}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            referrerPolicy="no-referrer"
            onError={() => setFailedSrc(trimmedSrc)}
            className="size-full object-cover object-top transition-transform duration-300 group-hover/doctor-card:scale-[1.03]"
          />
        )
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex size-full flex-col items-center justify-center gap-2 bg-accent/60 text-accent-foreground"
        >
          <span className="inline-flex size-16 items-center justify-center rounded-full border border-primary/20 bg-card text-lg font-semibold text-primary shadow-2xs">
            {initials}
          </span>
        </div>
      )}
    </div>
  );
}
