"use client";

import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  Globe,
  Layers,
  MessagesSquare,
  ReceiptText,
  Stethoscope,
  UserRound,
  Users,
} from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { DashboardStatCard } from "@/components/dashboard/shared/dashboard-stat-card";
import { QuickActionCard } from "@/components/dashboard/shared/quick-action-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PRIVATE_ROUTES, PUBLIC_ROUTES } from "@/constants/routes";

export function AdminOverview() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Platform Overview"
        description="Central administration workspace for CareSync governance, doctor credential review, and operational monitoring."
        badge={
          <Badge
            variant="outline"
            className="rounded-full border-primary/30 bg-accent px-2.5 py-0.5 text-xs font-semibold text-primary"
          >
            Administrator
          </Badge>
        }
        actions={
          <Button asChild variant="outline" size="sm" className="gap-1.5">
            <Link href={PRIVATE_ROUTES.PROFILE}>
              <UserRound className="size-4" aria-hidden="true" />
              <span>My Profile</span>
            </Link>
          </Button>
        }
      />

      {/* Structural Stat Cards — No Invented Numbers */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          icon={Users}
          label="Total Users"
          value="—"
          description="Awaiting /api/admin/analytics"
        />
        <DashboardStatCard
          icon={BadgeCheck}
          label="Pending Verifications"
          value="—"
          description="Awaiting doctor review API"
        />
        <DashboardStatCard
          icon={CalendarDays}
          label="Platform Bookings"
          value="—"
          description="Awaiting appointments module"
        />
        <DashboardStatCard
          icon={ReceiptText}
          label="Audited Transactions"
          value="—"
          description="Awaiting payment audit module"
        />
      </div>

      {/* Currently Active Admin Shortcuts */}
      <DashboardSection
        title="Available Controls & Public Verification"
        description="Inspect public directory presentation or update your administrator account settings."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <QuickActionCard
            icon={UserRound}
            title="My Profile"
            description="Update your administrator contact details and profile photo."
            href={PRIVATE_ROUTES.PROFILE}
          />
          <QuickActionCard
            icon={Stethoscope}
            title="Public Specialists Directory"
            description="Review how verified specialists appear to patients in search."
            href={PUBLIC_ROUTES.DOCTORS}
          />
          <QuickActionCard
            icon={Building2}
            title="Clinics & Departments"
            description="Inspect partner clinic listings and medical department categories."
            href={PUBLIC_ROUTES.CLINICS}
          />
          <QuickActionCard
            icon={Globe}
            title="CareSync Public Website"
            description="Return to the main CareSync homepage while preserving your admin session."
            href={PUBLIC_ROUTES.HOME}
          />
        </div>
      </DashboardSection>

      {/* Upcoming Admin Management Modules */}
      <DashboardSection
        title="Scheduled Administration Modules"
        description="Role-restricted operational workspaces prepared for upcoming CareSync administrative milestones."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <QuickActionCard
            icon={BadgeCheck}
            title="Doctor Verification Queue"
            description="Inspect protected BMDC licenses, approve verified badges, or issue rejection feedback."
            disabled
            disabledBadge="Coming Soon"
          />
          <QuickActionCard
            icon={Users}
            title="User & Role Management"
            description="Audit registered accounts, manage roles, and suspend or reactivate accounts."
            disabled
            disabledBadge="Coming Soon"
          />
          <QuickActionCard
            icon={Layers}
            title="Department Management"
            description="Create, configure, and maintain medical specialty departments."
            disabled
            disabledBadge="Coming Soon"
          />
          <QuickActionCard
            icon={CalendarDays}
            title="Appointment Monitoring"
            description="Monitor consultation lifecycle across clinics and online sessions."
            disabled
            disabledBadge="Coming Soon"
          />
          <QuickActionCard
            icon={ReceiptText}
            title="Transaction Auditing"
            description="Review payment settlements, refunds, and platform revenue reports."
            disabled
            disabledBadge="Coming Soon"
          />
          <QuickActionCard
            icon={MessagesSquare}
            title="Support Tickets"
            description="Respond to patient and doctor support submissions from /contact."
            disabled
            disabledBadge="Coming Soon"
          />
        </div>
      </DashboardSection>
    </div>
  );
}
