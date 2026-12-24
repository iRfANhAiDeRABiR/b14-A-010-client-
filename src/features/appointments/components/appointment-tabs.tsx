"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  AppointmentGroupCounts,
  AppointmentListGroup,
} from "@/features/appointments/types/appointment.types";

const APPOINTMENT_TAB_ITEMS: Array<{
  value: AppointmentListGroup;
  label: string;
}> = [
  { value: "all", label: "All" },
  { value: "upcoming", label: "Upcoming" },
  { value: "pending_payment", label: "Pending Payment" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export interface AppointmentTabsProps {
  value: AppointmentListGroup;
  counts: AppointmentGroupCounts | null;
  onChange: (group: AppointmentListGroup) => void;
}

export function AppointmentTabs({
  value,
  counts,
  onChange,
}: AppointmentTabsProps) {
  return (
    <Tabs
      value={value}
      onValueChange={(nextValue) => onChange(nextValue as AppointmentListGroup)}
    >
      <div className="overflow-x-auto pb-1">
        <TabsList className="h-auto w-full justify-start gap-1 rounded-xl p-1 sm:w-auto">
          {APPOINTMENT_TAB_ITEMS.map((tab) => {
            const count = counts ? counts[tab.value] : undefined;

            return (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm"
              >
                <span>{tab.label}</span>
                {typeof count === "number" ? (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-background/80 px-1.5 py-0.5 text-[11px] font-semibold text-foreground">
                    {count}
                  </span>
                ) : null}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </div>
    </Tabs>
  );
}
