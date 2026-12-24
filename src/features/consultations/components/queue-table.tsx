"use client";

import { QueueTableRow } from "@/features/consultations/components/queue-table-row";
import type { OperatorAppointmentQueueItem } from "@/features/consultations/types/consultation.types";
import { formatDhakaDateHeading } from "@/features/schedule/utils/schedule-date.utils";

export interface QueueTableProps {
  items: readonly OperatorAppointmentQueueItem[];
  selectedDate: string;
  canOperate: boolean;
  nextScheduledId?: string | null;
}

export function QueueTable({
  items,
  selectedDate,
  canOperate,
  nextScheduledId,
}: QueueTableProps) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-2xs md:block">
      <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-3">
        <h2 className="font-heading text-sm font-semibold text-foreground">
          Patient Queue — {formatDhakaDateHeading(selectedDate)}
        </h2>
        <span className="text-xs text-muted-foreground">
          Chronological schedule order (Asia/Dhaka)
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/20 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <th scope="col" className="px-4 py-3">
                Appointment Time
              </th>
              <th scope="col" className="px-4 py-3">
                Patient
              </th>
              <th scope="col" className="px-4 py-3">
                Booking Reference
              </th>
              <th scope="col" className="px-4 py-3">
                Mode
              </th>
              <th scope="col" className="px-4 py-3">
                Attendance
              </th>
              <th scope="col" className="px-4 py-3">
                Progress
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {items.map((item) => (
              <QueueTableRow
                key={item.id}
                item={item}
                canOperate={canOperate}
                isNextUp={item.id === nextScheduledId}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
