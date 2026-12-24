"use client";

import {
  BookmarkCheck,
  CalendarClock,
  CreditCard,
  Headphones,
  Search,
  UserRound,
} from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { QuickActionCard } from "@/components/dashboard/shared/quick-action-card";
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
          description="Transaction ledgers and PDF billing invoices will unlock here."
          disabled
          disabledBadge="Coming Soon"
        />
      </div>
    </DashboardSection>
  );
}
