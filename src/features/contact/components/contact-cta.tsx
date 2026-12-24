import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ListChecks,
  Sparkles,
  Stethoscope,
} from "lucide-react";

import { Container } from "@/components/shared/container";
import { PUBLIC_ROUTES } from "@/constants/routes";

const CONTEXTUAL_HELP_LINKS = [
  {
    icon: Stethoscope,
    title: "Find a Specialist",
    description:
      "Browse doctors by specialty, consultation fee, rating, and location.",
    href: PUBLIC_ROUTES.DOCTORS,
  },
  {
    icon: ListChecks,
    title: "How It Works",
    description:
      "Learn how to pick a slot, complete payment, and join consultations.",
    href: PUBLIC_ROUTES.HOW_IT_WORKS,
  },
  {
    icon: Building2,
    title: "Clinics & Departments",
    description:
      "Discover partner medical centers and available clinical departments.",
    href: PUBLIC_ROUTES.CLINICS,
  },
  {
    icon: Sparkles,
    title: "AI Health Assistant",
    description:
      "Explore general guidance on medical departments and specialist discovery.",
    href: PUBLIC_ROUTES.AI_ASSISTANT,
  },
] as const;

export function ContactCta() {
  return (
    <section
      aria-labelledby="contact-other-help-heading"
      className="border-t border-border/70 bg-section-alt/55 py-12 sm:py-16"
    >
      <Container className="space-y-6">
        <div className="space-y-1">
          <h2
            id="contact-other-help-heading"
            className="font-heading text-2xl font-bold tracking-tight text-foreground"
          >
            Looking for something else?
          </h2>
          <p className="text-sm text-muted-foreground">
            Jump directly to specialist search, clinics, or our booking guide.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CONTEXTUAL_HELP_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-2xs transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-sm focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                <div className="space-y-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-heading text-base font-semibold text-foreground transition-colors group-hover:text-primary">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  <span>Explore</span>
                  <ArrowRight
                    className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
