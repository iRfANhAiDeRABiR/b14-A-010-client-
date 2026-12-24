import { CheckCircle2 } from "lucide-react";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  APPOINTMENT_STATUS_EXPLANATIONS,
  DASHBOARD_CAPABILITIES,
} from "@/constants/workflow";

export function AppointmentManagement() {
  return (
    <section
      aria-labelledby="appointment-management-heading"
      className="bg-background py-14 sm:py-16 lg:py-24"
    >
      <Container className="space-y-10">
        <SectionHeading
          titleId="appointment-management-heading"
          eyebrow="Patient Dashboard"
          title="Track Appointments, Receipts, and Prescriptions"
          description="Your CareSync dashboard keeps booking statuses, payment records, and consultation documents organized in one secure space."
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Capabilities List */}
          <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-2xs sm:p-8 lg:col-span-5">
            <h3 className="font-heading text-lg font-semibold text-foreground">
              What You Can Manage
            </h3>

            <ul className="space-y-3.5">
              {DASHBOARD_CAPABILITIES.map((capability) => (
                <li
                  key={capability}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/85"
                >
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>{capability}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Appointment Status Legend */}
          <div className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-2xs sm:p-8 lg:col-span-7">
            <div className="space-y-1">
              <h3 className="font-heading text-lg font-semibold text-foreground">
                Understanding Appointment Statuses
              </h3>
              <p className="text-sm text-muted-foreground">
                Appointment statuses track your booking lifecycle separately
                from payment status and consultation progress.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {APPOINTMENT_STATUS_EXPLANATIONS.map((item) => (
                <div
                  key={item.status}
                  className="space-y-2.5 rounded-xl border border-border/80 bg-muted/35 p-4"
                >
                  <StatusBadge status={item.status} />
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
