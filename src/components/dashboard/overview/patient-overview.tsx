"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CreditCard,
  Headphones,
  Heart,
  Sparkles,
  Stethoscope,
  UserRound,
} from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import {
  DashboardEmptyState,
} from "@/components/dashboard/shared/dashboard-shared";
import { DashboardStatCard } from "@/components/dashboard/shared/dashboard-stat-card";
import { QuickActionCard } from "@/components/dashboard/shared/quick-action-card";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { Button } from "@/components/ui/button";
import {
  PATIENT_ROUTES,
  PRIVATE_ROUTES,
  PUBLIC_ROUTES,
} from "@/constants/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useSavedDoctors } from "@/features/saved-specialists/hooks/use-saved-doctors";

function getFirstName(fullName: string | undefined): string {
  if (!fullName) {
    return "there";
  }
  const first = fullName.trim().split(/\s+/)[0];
  return first || "there";
}

export function PatientOverview() {
  const { user } = useAuth();
  const { savedDoctors, count: savedCount, isLoadingList } = useSavedDoctors();

  const firstName = getFirstName(user?.name);
  const previewDoctors = savedDoctors.slice(0, 3);

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={`Welcome back, ${firstName}`}
        description="Manage your saved medical specialists, personal profile, and upcoming care modules in one place."
        actions={
          <Button asChild size="sm" className="gap-1.5">
            <Link href={PUBLIC_ROUTES.DOCTORS}>
              <Stethoscope className="size-4" aria-hidden="true" />
              <span>Find Specialists</span>
            </Link>
          </Button>
        }
      />

      {/* Honest Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          icon={Heart}
          label="Saved Specialists"
          value={savedCount}
          description="View your bookmarked doctors"
          href={PATIENT_ROUTES.SAVED}
          isLoading={isLoadingList}
        />
        <DashboardStatCard
          icon={CalendarDays}
          label="Upcoming Appointments"
          value="—"
          description="Available when booking connects"
        />
        <DashboardStatCard
          icon={CreditCard}
          label="Payment Receipts"
          value="—"
          description="Available after payment module"
        />
        <DashboardStatCard
          icon={UserRound}
          label="Account Status"
          value={user?.accountStatus === "suspended" ? "Suspended" : "Active"}
          description="Manage personal details & photo"
          href={PRIVATE_ROUTES.PROFILE}
        />
      </div>

      {/* Quick Actions */}
      <DashboardSection
        title="Quick Actions"
        description="Jump straight to specialist discovery, saved doctors, or your profile settings."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <QuickActionCard
            icon={Stethoscope}
            title="Find a Specialist"
            description="Browse verified doctors by department, location, consultation mode, and fee."
            href={PUBLIC_ROUTES.DOCTORS}
          />
          <QuickActionCard
            icon={Heart}
            title="Saved Specialists"
            description="Revisit doctors you bookmarked for quick consultation scheduling."
            href={PATIENT_ROUTES.SAVED}
          />
          <QuickActionCard
            icon={UserRound}
            title="My Profile"
            description="Update your contact number, short biography, and profile photo."
            href={PRIVATE_ROUTES.PROFILE}
          />
          <QuickActionCard
            icon={Headphones}
            title="Contact Support"
            description="Reach CareSync patient support or submit a help ticket anytime."
            href={PUBLIC_ROUTES.CONTACT}
          />
        </div>
      </DashboardSection>

      {/* Saved Specialists Preview */}
      <DashboardSection
        title="Saved Specialists"
        description="Your bookmarked CareSync doctors ready for quick comparison and booking."
        action={
          savedCount > 0 ? (
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link href={PATIENT_ROUTES.SAVED}>
                <span>View All ({savedCount})</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          ) : null
        }
      >
        {previewDoctors.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {previewDoctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        ) : (
          <DashboardEmptyState
            icon={Heart}
            title="No saved specialists yet"
            description="Bookmark preferred doctors while browsing the specialist directory to access them quickly here."
            action={
              <Button asChild size="sm">
                <Link href={PUBLIC_ROUTES.DOCTORS}>Browse Specialists</Link>
              </Button>
            }
          />
        )}
      </DashboardSection>

      {/* Upcoming Modules Notice */}
      <DashboardSection
        title="Upcoming Care Modules"
        description="Additional patient workflows scheduled in upcoming CareSync milestones."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <QuickActionCard
            icon={CalendarDays}
            title="My Appointments"
            description="Track confirmed video and in-person visits, consultation notes, and cancellations."
            disabled
            disabledBadge="Coming Soon"
          />
          <QuickActionCard
            icon={CreditCard}
            title="Payment History & Invoices"
            description="Review transaction history and download PDF consultation invoices."
            disabled
            disabledBadge="Coming Soon"
          />
          <QuickActionCard
            icon={Sparkles}
            title="AI Health Assistant"
            description="Describe symptoms to receive guidance on choosing the right medical department."
            disabled
            disabledBadge="Coming Soon"
          />
        </div>
      </DashboardSection>
    </div>
  );
}
