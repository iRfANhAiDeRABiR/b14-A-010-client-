import Link from "next/link";
import { ArrowRight, ExternalLink, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ContactOptionCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  detailLabel?: string;
  actionLabel: string;
  href: string;
  isExternal?: boolean;
  className?: string;
}

export function ContactOptionCard({
  icon: Icon,
  title,
  description,
  detailLabel,
  actionLabel,
  href,
  isExternal = false,
  className,
}: ContactOptionCardProps) {
  const isAnchorOrScheme =
    href.startsWith("tel:") ||
    href.startsWith("mailto:") ||
    href.startsWith("#") ||
    isExternal;

  return (
    <article
      className={cn(
        "flex h-full flex-col justify-between gap-5 rounded-2xl border border-border bg-card p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-sm",
        className
      )}
    >
      <div className="space-y-3.5">
        <div className="inline-flex size-11 items-center justify-center rounded-xl border border-primary/20 bg-accent text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <h2 className="font-heading text-lg font-semibold text-card-foreground">
            {title}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        {detailLabel ? (
          <p className="break-all text-sm font-semibold text-foreground">
            {detailLabel}
          </p>
        ) : null}
      </div>

      <div>
        <Button variant="outline" size="sm" asChild className="w-full justify-between">
          {isAnchorOrScheme ? (
            <a
              href={href}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
            >
              <span>{actionLabel}</span>
              {isExternal ? (
                <ExternalLink className="size-4" aria-hidden="true" />
              ) : (
                <ArrowRight className="size-4" aria-hidden="true" />
              )}
            </a>
          ) : (
            <Link href={href}>
              <span>{actionLabel}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </Button>
      </div>
    </article>
  );
}
