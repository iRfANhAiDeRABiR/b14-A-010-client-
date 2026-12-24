import type {
  ScheduleSortOption,
  ScheduleViewMode,
  SlotStatus,
} from "@/features/schedule/types/slot.types";

export const SCHEDULE_VIEW_STORAGE_KEY = "caresync-schedule-view" as const;

export const SCHEDULE_VIEW_OPTIONS: readonly {
  value: ScheduleViewMode;
  label: string;
}[] = [
  { value: "month", label: "Month" },
  { value: "week", label: "Week" },
  { value: "day", label: "Day" },
  { value: "list", label: "List" },
];

export const SCHEDULE_SORT_OPTIONS: readonly {
  value: ScheduleSortOption;
  label: string;
}[] = [
  { value: "earliest", label: "Earliest First" },
  { value: "latest", label: "Latest First" },
  { value: "fee_asc", label: "Fee: Low to High" },
  { value: "fee_desc", label: "Fee: High to Low" },
];

export const SLOT_STATUS_LABELS: Record<SlotStatus, string> = {
  available: "Available",
  held: "Held",
  booked: "Booked",
  cancelled: "Cancelled",
};

export const SCHEDULE_DURATION_PRESETS = [15, 20, 30, 45, 60] as const;

export const DEFAULT_SCHEDULE_PAGE = 1;
export const DEFAULT_SCHEDULE_LIST_LIMIT = 10;
export const SCHEDULE_LIST_PAGE_SIZE_OPTIONS = [10, 20, 50] as const;
export const CALENDAR_RANGE_FETCH_LIMIT = 200;

export const MAX_CONSULTATION_FEE_BDT = 50000;
export const OPERATOR_SCHEDULE_POLL_INTERVAL_MS = 12000;
