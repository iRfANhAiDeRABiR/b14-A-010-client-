import type {
  AppointmentStatus,
  AttendanceStatus,
  ConsultationMode,
  ConsultationProgress,
} from "@/types";

export const DEFAULT_QUEUE_PAGE = 1;
export const DEFAULT_QUEUE_LIMIT = 10;
export const QUEUE_PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

export const OPERATOR_QUEUE_POLL_INTERVAL_MS = 8000;
export const QUEUE_SEARCH_DEBOUNCE_MS = 350;

export const QUEUE_PROGRESS_OPTIONS: readonly {
  value: ConsultationProgress | "all";
  label: string;
}[] = [
  { value: "all", label: "All Progress" },
  { value: "Pending", label: "Pending" },
  { value: "In-Progress", label: "In Progress" },
  { value: "Completed", label: "Completed" },
];

export const QUEUE_ATTENDANCE_OPTIONS: readonly {
  value: AttendanceStatus | "all";
  label: string;
}[] = [
  { value: "all", label: "All Attendance" },
  { value: "Not Marked", label: "Not Marked" },
  { value: "Present", label: "Present" },
  { value: "Absent", label: "Absent" },
];

export const QUEUE_MODE_OPTIONS: readonly {
  value: ConsultationMode | "all";
  label: string;
}[] = [
  { value: "all", label: "All Modes" },
  { value: "Online", label: "Online" },
  { value: "In-Person", label: "In-Person" },
];

export const QUEUE_APPOINTMENT_STATUS_OPTIONS: readonly {
  value: Extract<AppointmentStatus, "Confirmed" | "Completed" | "Cancelled"> | "all";
  label: string;
}[] = [
  { value: "all", label: "All Statuses" },
  { value: "Confirmed", label: "Confirmed" },
  { value: "Completed", label: "Completed" },
  { value: "Cancelled", label: "Cancelled" },
];

export const CONSULTATION_DOCUMENT_MAX_BYTES = 10 * 1024 * 1024;
export const CONSULTATION_DOCUMENT_ACCEPTED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
] as const;
export const CONSULTATION_DOCUMENT_ACCEPT_STRING = ".pdf,.jpg,.jpeg,.png";

export const PRESCRIPTION_TEXT_LIMITS = {
  CLINICAL_ASSESSMENT_MAX: 2000,
  ADDITIONAL_INSTRUCTIONS_MAX: 2000,
  FOLLOW_UP_INSTRUCTIONS_MAX: 1000,
  MEDICINE_NAME_MAX: 160,
  MEDICINE_META_MAX: 120,
  MEDICINE_INSTRUCTIONS_MAX: 400,
  NOTES_SECTION_MAX: 2500,
} as const;
