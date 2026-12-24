import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";

export function DoctorAiHelpCta() {
  return (
    <section
      aria-labelledby="catalog-ai-help-heading"
      className="mt-12 rounded-2xl border border-primary/20 bg-accent/50 p-6 sm:p-7"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-card text-primary shadow-2xs">
            <Sparkles className="size-5" aria-hidden="true" />
          </div>

          <div className="space-y-1">
            <h2
              id="catalog-ai-help-heading"
              className="font-heading text-lg font-semibold text-foreground"
            >
              Not sure which specialist you need?
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Explore the CareSync AI Health Assistant for general guidance on
              medical departments and specialist discovery before booking.
            </p>
            <p className="text-xs text-muted-foreground/85">
              Informational support only — not a medical diagnosis or emergency
              service.
            </p>
          </div>
        </div>

        <Button variant="outline" asChild className="shrink-0 bg-card">
          <Link href={PUBLIC_ROUTES.AI_ASSISTANT}>
            <span>Explore AI Assistant</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
