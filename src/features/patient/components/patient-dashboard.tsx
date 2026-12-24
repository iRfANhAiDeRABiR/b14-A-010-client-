"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { ROUTE_HELPERS } from "@/constants/routes";
import { CancelAppointmentDialog } from "@/features/appointments/components/cancel-appointment-dialog";
import { useAppointmentMeeting } from "@/features/appointments/hooks/use-appointment-meeting";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { NextAppointment } from "@/features/patient/components/next-appointment";
import { PatientDashboardSkeleton } from "@/features/patient/components/patient-dashboard-skeleton";
import { PatientQuickActions } from "@/features/patient/components/patient-quick-actions";
import { PatientStats } from "@/features/patient/components/patient-stats";
import { PatientWelcome } from "@/features/patient/components/patient-welcome";
import { RecentConsultations } from "@/features/patient/components/recent-consultations";
import { RecentPaymentsPreview } from "@/features/patient/components/recent-payments-preview";
import { SavedDoctorsPreview } from "@/features/patient/components/saved-doctors-preview";
import { UpcomingAppointments } from "@/features/patient/components/upcoming-appointments";
import { usePatientAnalytics } from "@/features/patient/hooks/use-patient-analytics";
import { usePaymentHistory } from "@/features/payments/hooks/use-payment-history";
import { usePaymentSummary } from "@/features/payments/hooks/use-payment-summary";
import { useSavedDoctors } from "@/features/saved-specialists/hooks/use-saved-doctors";

export function PatientDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    analytics,
    isPending: isAnalyticsPending,
    isError: isAnalyticsError,
    refetch: refetchAnalytics,
    isDemoPreview,
  } = usePatientAnalytics();
  const { savedDoctors, count: savedCount, isLoading: isSavedLoading } =
    useSavedDoctors();
  const { summary: paymentSummary } = usePaymentSummary();
  const {
    payments: recentPayments,
    isPending: isRecentPaymentsLoading,
    isError: isRecentPaymentsError,
  } = usePaymentHistory({
    sort: "newest",
    page: 1,
    limit: 3,
  });
  const {
    mutate: openMeeting,
    isPending: isOpeningMeeting,
    variables: joiningAppointmentId,
  } = useAppointmentMeeting();

  const [appointmentToCancel, setAppointmentToCancel] =
    React.useState<AppointmentRecord | null>(null);

  if (isAnalyticsPending && !analytics) {
    return <PatientDashboardSkeleton />;
  }

  const upcomingItems =
    analytics?.upcomingList ??
    (analytics?.nextAppointment ? [analytics.nextAppointment] : []);

  return (
    <div className="space-y-6">
      <PatientWelcome
        patientName={user?.name}
        upcomingCount={analytics?.upcomingAppointments ?? 0}
        pendingPaymentCount={analytics?.pendingPayments ?? 0}
        isDemoPreview={isDemoPreview}
      />

      {isAnalyticsError ? (
        <DashboardError
          title="Unable to load dashboard summary"
          message="We couldn't retrieve your appointment metrics right now. Please retry."
          onRetry={() => {
            void refetchAnalytics();
          }}
        />
      ) : null}

      <PatientStats
        analytics={analytics}
        paymentSummary={paymentSummary}
        savedCountFallback={savedCount}
        isLoading={isAnalyticsPending && !analytics}
      />

      <NextAppointment appointment={analytics?.nextAppointment ?? null} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <UpcomingAppointments
          appointments={upcomingItems}
          onJoinConsultation={(appointmentId) => openMeeting(appointmentId)}
          joiningAppointmentId={
            isOpeningMeeting ? (joiningAppointmentId ?? null) : null
          }
          onRequestCancel={(appointment) => setAppointmentToCancel(appointment)}
        />

        <RecentConsultations
          appointments={analytics?.recentAppointments ?? []}
          onRequestReview={(appointment) => {
            router.push(
              `${ROUTE_HELPERS.patientAppointmentDetails(appointment.id)}#review`
            );
          }}
        />
      </div>

      <RecentPaymentsPreview
        payments={recentPayments}
        isLoading={isRecentPaymentsLoading && recentPayments.length === 0}
        isError={isRecentPaymentsError}
      />

      <SavedDoctorsPreview
        doctors={savedDoctors}
        isLoading={isSavedLoading}
      />

      <PatientQuickActions />

      <CancelAppointmentDialog
        appointment={appointmentToCancel}
        open={Boolean(appointmentToCancel)}
        onOpenChange={(open) => {
          if (!open) {
            setAppointmentToCancel(null);
          }
        }}
      />
    </div>
  );
}
