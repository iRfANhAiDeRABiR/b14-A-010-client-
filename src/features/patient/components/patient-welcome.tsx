"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarDays, Search } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PATIENT_ROUTES, PUBLIC_ROUTES } from "@/constants/routes";

function subscribeNoop() {
  return () => {};
}

function getDhakaHourSnapshot(): number {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Dhaka",
      hour: "numeric",
      hour12: false,
    }).formatToParts(new Date());
    const hourStr = parts.find((part) => part.type === "hour")?.value ?? "12";
    const parsed = Number.parseInt(hourStr, 10);
    return Number.isNaN(parsed) ? 12 : parsed % 24;
  } catch {
    return 12;
  }
}

function getServerHourSnapshot(): number | null {
  return null;
}

function resolveGreeting(hour: number | null): string {
  if (hour === null) {
    return "Welcome back";
  }
  if (hour < 12) {
    return "Good morning";
  }
  if (hour < 17) {
    return "Good afternoon";
  }
  return "Good evening";
}

function getFirstName(fullName: string | null | undefined): string {
  const cleaned = fullName?.trim();
  if (!cleaned) {
    return "Patient";
  }
  const [first] = cleaned.split(/\s+/);
  return first || "Patient";
}

export interface PatientWelcomeProps {
  patientName?: string | null;
  upcomingCount?: number;
  pendingPaymentCount?: number;
  isDemoPreview?: boolean;
}

export function PatientWelcome({
  patientName,
  upcomingCount = 0,
  pendingPaymentCount = 0,
  isDemoPreview = false,
}: PatientWelcomeProps) {
  const dhakaHour = React.useSyncExternalStore(
    subscribeNoop,
    getDhakaHourSnapshot,
    getServerHourSnapshot
  );

  const greeting = resolveGreeting(dhakaHour);
  const firstName = getFirstName(patientName);

  const summaryParts: string[] = [];
  if (upcomingCount > 0) {
    summaryParts.push(
      `You have ${upcomingCount} upcoming ${upcomingCount === 1 ? "consultation" : "consultations"}`
    );
  }
  if (pendingPaymentCount > 0) {
    summaryParts.push(
      `${pendingPaymentCount} pending ${pendingPaymentCount === 1 ? "payment" : "payments"} awaiting confirmation`
    );
  }

  const description =
    summaryParts.length > 0
      ? `${summaryParts.join(" and ")}.`
      : "Manage your specialist consultations, digital prescriptions, and saved doctors from one place.";

  return (
    <DashboardPageHeader
      title={`${greeting}, ${firstName}`}
      description={description}
      badge={
        isDemoPreview ? (
          <Badge
            variant="outline"
            className="border-warning-border bg-warning-subtle text-warning"
          >
            Development Preview Data
          </Badge>
        ) : undefined
      }
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild variant="outline" size="sm" className="gap-1.5">
            <Link href={PATIENT_ROUTES.APPOINTMENTS}>
              <CalendarDays className="size-4" aria-hidden="true" />
              <span>My Appointments</span>
            </Link>
          </Button>
          <Button asChild size="sm" className="gap-1.5">
            <Link href={PUBLIC_ROUTES.DOCTORS}>
              <Search className="size-4" aria-hidden="true" />
              <span>Find Doctor</span>
            </Link>
          </Button>
        </div>
      }
    />
  );
}
