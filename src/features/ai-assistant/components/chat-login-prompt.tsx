import Link from "next/link";
import {
  Building2,
  Compass,
  LayoutDashboard,
  LogIn,
  MessageCircle,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from "lucide-react";

import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import {
  AI_CONVERSATION_STARTERS,
  AI_HEALTH_DISCLAIMER_COPY,
} from "@/constants/ai-assistant";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { AIHealthDisclaimer } from "@/features/ai-assistant/components/ai-health-disclaimer";
import {
  buildLoginRedirectUrl,
  getDashboardPath,
} from "@/features/auth/utils/auth.utils";
import type { UserRole } from "@/types";

export interface ChatLoginPromptProps {
  mode: "guest" | "non-patient";
  role?: UserRole | null;
}

export function ChatLoginPrompt({ mode, role }: ChatLoginPromptProps) {
  const loginHref = buildLoginRedirectUrl(PUBLIC_ROUTES.AI_ASSISTANT);
  const dashboardHref = role ? getDashboardPath(role) : PUBLIC_ROUTES.HOME;

  return (
    <Container className="py-10 sm:py-14">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-accent px-3 py-1 text-xs font-semibold text-primary">
                <Sparkles className="size-3.5" aria-hidden="true" />
                <span>CareSync AI Health Assistant</span>
              </div>

              <h1 className="font-heading text-[clamp(1.65rem,3vw,2.25rem)] leading-tight font-bold tracking-tight text-foreground">
                General Health Guidance &amp; Specialist Discovery
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Describe health concerns conversationally, learn which medical
                department may fit best, and explore verified specialists across
                CareSync.
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
              {mode === "guest" ? (
                <Button asChild size="lg" className="font-semibold">
                  <Link href={loginHref}>
                    <LogIn className="mr-2 size-4" aria-hidden="true" />
                    Login to Start Chatting
                  </Link>
                </Button>
              ) : (
                <Button asChild size="lg" variant="outline">
                  <Link href={dashboardHref}>
                    <LayoutDashboard className="mr-2 size-4" aria-hidden="true" />
                    Return to {role === "admin" ? "Admin" : "Doctor"} Workspace
                  </Link>
                </Button>
              )}

              <Button asChild variant="outline" size="lg">
                <Link href={PUBLIC_ROUTES.DOCTORS}>
                  <Stethoscope className="mr-2 size-4" aria-hidden="true" />
                  Browse Specialists
                </Link>
              </Button>
            </div>
          </div>

          {mode === "non-patient" ? (
            <div
              role="note"
              className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100"
            >
              <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <div className="space-y-1 text-xs leading-relaxed">
                <p className="font-semibold">Patient Account Required for Chat</p>
                <p>
                  You are currently signed in as{" "}
                  <span className="font-semibold">
                    {role === "admin" ? "Administrator" : "Doctor / Operator"}
                  </span>
                  . Interactive symptom guidance is restricted to Patient
                  accounts, while specialist search and department directories
                  remain publicly browsable.
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {/* Capabilities & Sample Prompts */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
            <MessageCircle className="size-5 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-heading text-sm font-semibold text-foreground">
              Conversational Orientation
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Ask questions naturally in English or Bangla and organize notes
              ahead of a doctor consultation.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
            <Compass className="size-5 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-heading text-sm font-semibold text-foreground">
              Department Matching
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Discover relevant CareSync departments such as Cardiology,
              Neurology, Pediatrics, Dermatology, or Orthopedics.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
            <Building2 className="size-5 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-heading text-sm font-semibold text-foreground">
              Verified Specialist Booking
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Navigate straight to verified doctor profiles, open slots, and the
              standard booking workflow.
            </p>
          </div>
        </div>

        <section
          aria-labelledby="example-starters-heading"
          className="space-y-3"
        >
          <h2
            id="example-starters-heading"
            className="font-heading text-sm font-semibold text-foreground"
          >
            Example Questions Patients Ask
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {AI_CONVERSATION_STARTERS.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-border/80 bg-muted/20 p-4 text-xs"
              >
                <p className="font-semibold text-foreground">{item.title}</p>
                <p className="mt-1 leading-relaxed text-muted-foreground">
                  &ldquo;{item.prompt}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </section>

        <AIHealthDisclaimer showPrivacyReminder />

        {/* Emergency Accessibility Reminder Even Without Auth */}
        <p className="text-center text-xs text-muted-foreground">
          Medical Emergency? Call{" "}
          <a
            href={AI_HEALTH_DISCLAIMER_COPY.verifiedEmergencyServices[0].telHref}
            className="font-semibold text-destructive underline"
          >
            {AI_HEALTH_DISCLAIMER_COPY.verifiedEmergencyServices[0].number}
          </a>{" "}
          (Bangladesh National Emergency Service) or{" "}
          <a
            href={AI_HEALTH_DISCLAIMER_COPY.verifiedEmergencyServices[1].telHref}
            className="font-semibold text-primary underline"
          >
            {AI_HEALTH_DISCLAIMER_COPY.verifiedEmergencyServices[1].number}
          </a>{" "}
          immediately.
        </p>
      </div>
    </Container>
  );
}
