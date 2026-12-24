"use client";

import {
  BookmarkCheck,
  CalendarClock,
  CreditCard,
  Headphones,
  Search,
  Sparkles,
  UserRound,
} from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { QuickActionCard } from "@/components/dashboard/shared/quick-action-card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  PATIENT_ROUTES,
  PRIVATE_ROUTES,
  PUBLIC_ROUTES,
  ROUTE_HELPERS,
} from "@/constants/routes";

export function PatientQuickActions() {
  return (
    <DashboardSection
      title="Quick Actions"
      description="Jump directly to bookings, saved doctors, account settings, or CareSync support."
    >
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-primary/25 bg-accent/35 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-2xs">
            <Sparkles className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-0.5">
            <h3 className="font-heading text-sm font-semibold text-foreground">
              Need help finding the right specialist?
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Describe your concerns and explore relevant medical departments.
            </p>
          </div>
        </div>
        <Button asChild size="sm" className="shrink-0">
          <Link href={PUBLIC_ROUTES.AI_ASSISTANT}>
            <Sparkles className="mr-1.5 size-3.5" aria-hidden="true" />
            Ask AI Assistant
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <QuickActionCard
          icon={Search}
          title="Find a Specialist"
          description="Search verified physicians by department, city, fee range, or availability."
          href={PUBLIC_ROUTES.DOCTORS}
        />
        <QuickActionCard
          icon={CalendarClock}
          title="My Appointments"
          description="Track statuses, join online visits, read prescriptions, or cancel holds."
          href={PATIENT_ROUTES.APPOINTMENTS}
        />
        <QuickActionCard
          icon={BookmarkCheck}
          title="Saved Specialists"
          description="Revisit your bookmarked doctors and schedule a follow-up quickly."
          href={PATIENT_ROUTES.SAVED}
        />
        <QuickActionCard
          icon={UserRound}
          title="My Profile & Contact"
          description="Keep your phone number, avatar photo, and patient bio updated."
          href={PRIVATE_ROUTES.PROFILE}
        />
        <QuickActionCard
          icon={Headphones}
          title="Patient Support"
          description="Reach the CareSync desk for appointment or payment assistance."
          href={ROUTE_HELPERS.contactWithSubject("appointment-help")}
        />
        <QuickActionCard
          icon={CreditCard}
          title="Payment History & Invoices"
          description="Review verified transactions, retry unpaid holds, and download PDF receipts."
          href={PATIENT_ROUTES.PAYMENTS}
        />
      </div>
    </DashboardSection>
  );
}
