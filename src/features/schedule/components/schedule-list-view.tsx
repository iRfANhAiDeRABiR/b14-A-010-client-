"use client";

import { Hospital, Pencil, Trash2, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SCHEDULE_LIST_PAGE_SIZE_OPTIONS, DEFAULT_SCHEDULE_LIST_LIMIT } from "@/constants/schedule";
import { DoctorPagination } from "@/features/doctors/components/doctor-pagination";
import { ScheduleSlotCard } from "@/features/schedule/components/schedule-slot-card";
import { SlotStatusBadge } from "@/features/schedule/components/slot-status-badge";
import type { ConsultationSlot } from "@/features/schedule/types/slot.types";
import {
  calculateDurationMinutesFromHHmm,
  extractDhakaHHmm,
  formatDhakaShortDate,
  formatDurationLabel,
  formatHHmmTo12h,
  getSlotDateInDhaka,
  isSlotInPastByStartAt,
} from "@/features/schedule/utils/schedule-date.utils";
import {
  canDeleteConsultationSlot,
  canEditConsultationSlot,
} from "@/features/schedule/utils/slot-validation";
import type { PaginationMeta } from "@/types";
import { formatCurrency } from "@/utils";

export interface ScheduleListViewProps {
  slots: readonly ConsultationSlot[];
  meta: PaginationMeta;
  canManageSlots: boolean;
  isUpdating?: boolean;
  onSelectSlot: (slot: ConsultationSlot) => void;
  onEditSlot: (slot: ConsultationSlot) => void;
  onDeleteSlot: (slot: ConsultationSlot) => void;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export function ScheduleListView({
  slots,
  meta,
  canManageSlots,
  isUpdating = false,
  onSelectSlot,
  onEditSlot,
  onDeleteSlot,
  onPageChange,
  onLimitChange,
}: ScheduleListViewProps) {
  const startCount = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const endCount = Math.min(meta.total, meta.page * meta.limit);

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Showing{" "}
        <span className="font-semibold text-foreground tabular-nums">
          {startCount}–{endCount}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-foreground tabular-nums">
          {meta.total}
        </span>{" "}
        {meta.total === 1 ? "consultation slot" : "consultation slots"}
      </p>

      {/* Desktop Financial/Schedule Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-2xs lg:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-border bg-muted/45 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <tr>
                <th scope="col" className="px-4 py-3.5">
                  Date
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Start Time
                </th>
                <th scope="col" className="px-4 py-3.5">
                  End Time
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Duration
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Mode
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Fee
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Status
                </th>
                <th scope="col" className="px-4 py-3.5 text-right">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {slots.map((slot) => {
                const dateStr = getSlotDateInDhaka(slot.startAt);
                const startHHmm = extractDhakaHHmm(slot.startAt);
                const endHHmm = extractDhakaHHmm(slot.endAt);
                const durationMins = calculateDurationMinutesFromHHmm(
                  startHHmm,
                  endHHmm
                );
                const isPast = isSlotInPastByStartAt(slot.startAt);
                const editable = canManageSlots && canEditConsultationSlot(slot);
                const deletable = canManageSlots && canDeleteConsultationSlot(slot);

                return (
                  <tr
                    key={slot.id}
                    className="transition-colors hover:bg-muted/20"
                  >
                    <td className="px-4 py-3.5 font-medium whitespace-nowrap text-foreground">
                      {dateStr ? formatDhakaShortDate(dateStr) : "Scheduled"}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-foreground">
                      {formatHHmmTo12h(startHHmm)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-muted-foreground">
                      {formatHHmmTo12h(endHHmm)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-muted-foreground">
                      {formatDurationLabel(durationMins)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                        {slot.consultationMode === "Online" ? (
                          <Video
                            className="size-3.5 text-primary"
                            aria-hidden="true"
                          />
                        ) : (
                          <Hospital
                            className="size-3.5 text-primary"
                            aria-hidden="true"
                          />
                        )}
                        {slot.consultationMode}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-foreground tabular-nums">
                      {formatCurrency(slot.consultationFee)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <SlotStatusBadge status={slot.status} isPast={isPast} />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => onSelectSlot(slot)}
                          className="h-8 px-2.5 text-xs"
                        >
                          View
                        </Button>

                        {editable ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => onEditSlot(slot)}
                            aria-label={`Edit slot ${formatHHmmTo12h(startHHmm)}`}
                            className="h-8 gap-1 px-2.5 text-xs"
                          >
                            <Pencil className="size-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </Button>
                        ) : null}

                        {deletable ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => onDeleteSlot(slot)}
                            aria-label={`Delete slot ${formatHHmmTo12h(startHHmm)}`}
                            className="h-8 gap-1 px-2.5 text-xs text-destructive hover:bg-destructive-subtle/40 hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="grid grid-cols-1 gap-3 lg:hidden">
        {slots.map((slot) => (
          <ScheduleSlotCard
            key={slot.id}
            slot={slot}
            canManageSlots={canManageSlots}
            onSelect={onSelectSlot}
            onEdit={onEditSlot}
            onDelete={onDeleteSlot}
          />
        ))}
      </div>

      <DoctorPagination
        page={meta.page}
        limit={meta.limit}
        total={meta.total}
        totalPages={meta.totalPages}
        isUpdating={isUpdating}
        pageSizeOptions={SCHEDULE_LIST_PAGE_SIZE_OPTIONS}
        defaultPageSize={DEFAULT_SCHEDULE_LIST_LIMIT}
        entityLabel="Slots"
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
      />
    </div>
  );
}
