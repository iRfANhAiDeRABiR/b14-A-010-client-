export type SupportTicketStatus = "Open" | "In Progress" | "Resolved";

export interface ContactFormValues {
  name: string;
  email: string;
  subjectCategory: string;
  customSubject?: string;
  message: string;
}

export interface CreateSupportTicketPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  idempotencyKey?: string;
}

export interface SupportTicketConfirmation {
  ticketId: string;
  status: SupportTicketStatus;
  createdAt: string;
  isDemoPreview?: boolean;
}

export interface SupportTicketResponse {
  success: boolean;
  message: string;
  data: SupportTicketConfirmation;
}

export interface SupportTicketError {
  success: false;
  message: string;
  error?: {
    code?: string;
  };
}

/**
 * Full administrative ticket record shape reserved for Client Step 18 (Admin Ticket Management).
 * Public submission responses intentionally return only `SupportTicketConfirmation`.
 */
export interface SupportTicket {
  id: string;
  ticketId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: SupportTicketStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SupportScheduleDay {
  /** 0 = Sunday .. 6 = Saturday */
  day: number;
  label: string;
  open: string;
  close: string;
  closed?: boolean;
}

export interface SupportSchedule {
  timezone: string;
  days: readonly SupportScheduleDay[];
}

export interface MapLocationMarker {
  id: string;
  name: string;
  category?: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  href?: string;
  isClinic?: boolean;
}
