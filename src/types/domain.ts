export type UserRole = "patient" | "operator" | "admin";

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export type PaymentStatus = "Paid" | "Unpaid";

export type ConsultationMode = "In-Person" | "Online";

export type ConsultationProgress = "Pending" | "In-Progress" | "Completed";

export type AttendanceStatus = "Not Marked" | "Present" | "Absent";

export type VerificationStatus =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Verified"
  | "Suspended";

export type CareSyncStatus =
  | AppointmentStatus
  | PaymentStatus
  | ConsultationProgress
  | VerificationStatus;
