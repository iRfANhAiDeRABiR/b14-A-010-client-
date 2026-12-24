import { describe, expect, it } from "vitest";

import {
  consultationNotesSchema,
  validateConsultationDocumentFile,
} from "@/features/consultation-notes/schemas/consultation-notes.schema";
import type { AuthUser } from "@/features/auth/types/auth.types";
import type { OperatorConsultationDetail } from "@/features/consultations/types/consultation.types";
import {
  formatElapsedConsultationTime,
  isSafeHttpsMeetingUrl,
  resolveConsultationPermissions,
} from "@/features/consultations/utils/consultation-eligibility.utils";
import type { OperatorProfileRecord } from "@/features/operator/types/operator.types";
import { createPrescriptionSchema } from "@/features/prescriptions/schemas/prescription.schema";

const ACTIVE_USER: AuthUser = {
  id: "doc-op-1",
  name: "Dr. Ayesha Rahman",
  email: "doctor@caresync.test",
  role: "operator",
  profileImage: null,
  accountStatus: "active",
};

const APPROVED_PROFILE: OperatorProfileRecord = {
  id: "doc-op-1",
  applicationStatus: "approved",
  isVerified: true,
  canManageSlots: true,
  rejectionReason: null,
  professionalTitle: "Consultant Cardiologist",
  departmentId: "cardiology",
  departmentName: "Cardiology",
  specialization: "Cardiology",
  experience: 10,
  registrationNumber: "BMDC-SYN-1001",
  biography: "Verified specialist.",
  medicalConditions: [],
  qualifications: [{ degree: "MBBS", institution: "DMC", year: 2012 }],
  city: "Dhaka",
  consultationFee: 1500,
  consultationModes: ["Online", "In-Person"],
  documents: [],
};

function makeDetail(
  overrides: Partial<OperatorConsultationDetail> = {}
): OperatorConsultationDetail {
  return {
    id: "apt-1",
    appointmentReference: "CS-TEST-001",
    slotId: "slot-1",
    doctor: {
      id: "doc-op-1",
      name: "Dr. Ayesha Rahman",
      registrationNumber: "BMDC-SYN-1001",
      departmentName: "Cardiology",
      clinicName: "CareSync Heart Clinic",
    },
    patient: {
      id: "pat-1",
      name: "Tanvir Ahmed",
      patientReference: "PT-001",
    },
    consultationMode: "Online",
    consultationFee: 1500,
    currency: "BDT",
    startAt: "2026-12-28T10:00:00+06:00",
    endAt: "2026-12-28T10:30:00+06:00",
    appointmentStatus: "Confirmed",
    paymentStatus: "Paid",
    consultationProgress: "Pending",
    attendance: "Not Marked",
    ...overrides,
  };
}

describe("Consultation Eligibility, Status Transitions & Security Utilities", () => {
  it("blocks suspended or unapproved doctors from managing consultations", () => {
    const suspended = resolveConsultationPermissions({
      detail: makeDetail(),
      user: { ...ACTIVE_USER, accountStatus: "suspended" },
      profile: APPROVED_PROFILE,
    });
    expect(suspended.isOperatorEligible).toBe(false);
    expect(suspended.canUpdateAttendance).toBe(false);
    expect(suspended.canStartConsultation).toBe(false);
    expect(suspended.canEditPrescription).toBe(false);

    const pendingDoctor = resolveConsultationPermissions({
      detail: makeDetail(),
      user: ACTIVE_USER,
      profile: { ...APPROVED_PROFILE, applicationStatus: "pending", isVerified: false },
    });
    expect(pendingDoctor.isOperatorEligible).toBe(false);
  });

  it("enforces separate statuses and blocks skipping Pending -> Completed or absent start", () => {
    const pendingPaid = resolveConsultationPermissions({
      detail: makeDetail({ attendance: "Present", consultationProgress: "Pending" }),
      user: ACTIVE_USER,
      profile: APPROVED_PROFILE,
    });
    expect(pendingPaid.canUpdateAttendance).toBe(true);
    expect(pendingPaid.canStartConsultation).toBe(true);
    expect(pendingPaid.canCompleteConsultation).toBe(false);

    const absent = resolveConsultationPermissions({
      detail: makeDetail({ attendance: "Absent", consultationProgress: "Pending" }),
      user: ACTIVE_USER,
      profile: APPROVED_PROFILE,
    });
    expect(absent.canStartConsultation).toBe(false);

    const cancelled = resolveConsultationPermissions({
      detail: makeDetail({ appointmentStatus: "Cancelled" }),
      user: ACTIVE_USER,
      profile: APPROVED_PROFILE,
    });
    expect(cancelled.canUpdateAttendance).toBe(false);
    expect(cancelled.canStartConsultation).toBe(false);
    expect(cancelled.canEditPrescription).toBe(false);
    expect(cancelled.canAccessMeeting).toBe(false);

    const inProgress = resolveConsultationPermissions({
      detail: makeDetail({ consultationProgress: "In-Progress" }),
      user: ACTIVE_USER,
      profile: APPROVED_PROFILE,
    });
    expect(inProgress.canStartConsultation).toBe(false);
    expect(inProgress.canCompleteConsultation).toBe(true);
    expect(inProgress.canEditPrescription).toBe(true);
    expect(inProgress.canEditNotes).toBe(true);

    const completedLocked = resolveConsultationPermissions({
      detail: makeDetail({
        appointmentStatus: "Completed",
        consultationProgress: "Completed",
      }),
      user: ACTIVE_USER,
      profile: APPROVED_PROFILE,
    });
    expect(completedLocked.canUpdateAttendance).toBe(false);
    expect(completedLocked.canCompleteConsultation).toBe(false);

    const completedWithCorrection = resolveConsultationPermissions({
      detail: makeDetail({
        appointmentStatus: "Completed",
        consultationProgress: "Completed",
        permissions: { canCorrectAttendance: true },
      }),
      user: ACTIVE_USER,
      profile: APPROVED_PROFILE,
    });
    expect(completedWithCorrection.canUpdateAttendance).toBe(true);
  });

  it("validates strictly HTTPS meeting URLs and formats elapsed time from server startedAt", () => {
    expect(isSafeHttpsMeetingUrl("https://meet.caresync.example/room-1")).toBe(true);
    expect(isSafeHttpsMeetingUrl("http://meet.caresync.example/room-1")).toBe(false);
    expect(isSafeHttpsMeetingUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpsMeetingUrl("")).toBe(false);

    const start = "2026-12-28T10:00:00Z";
    const tenMinFiveSecLater = new Date("2026-12-28T10:10:05Z").getTime();
    expect(formatElapsedConsultationTime(start, tenMinFiveSecLater)).toBe("10:05");
  });
});

describe("Prescription & Consultation Notes Validation Schemas", () => {
  it("validates medicine rows, follow-up dates, Bangla/Unicode text, and non-empty submissions", () => {
    const fixedNow = new Date("2026-12-28T10:00:00+06:00");
    const schema = createPrescriptionSchema({ getReferenceNow: () => fixedNow });

    // Empty submission rejected
    expect(
      schema.safeParse({
        clinicalAssessment: "",
        medicines: [],
        additionalInstructions: "",
        followUpDate: "",
        followUpInstructions: "",
      }).success
    ).toBe(false);

    // Medicine row without name rejected
    expect(
      schema.safeParse({
        clinicalAssessment: "Test note",
        medicines: [{ name: "   ", strength: "500mg" }],
      }).success
    ).toBe(false);

    // Past follow-up date rejected
    expect(
      schema.safeParse({
        clinicalAssessment: "Test assessment",
        medicines: [],
        followUpDate: "2026-12-27",
      }).success
    ).toBe(false);

    // Non-medication Bangla/English instruction valid
    expect(
      schema.safeParse({
        clinicalAssessment: "Routine follow-up review",
        medicines: [],
        additionalInstructions: "পর্যাপ্ত পানি পান করুন এবং বিশ্রাম নিন।",
        followUpDate: "2027-01-05",
      }).success
    ).toBe(true);
  });

  it("enforces supported formats and 10MB cap for private medical document uploads", () => {
    expect(
      consultationNotesSchema.safeParse({
        consultationSummary: "",
        visibility: "patient_visible",
      }).success
    ).toBe(false);

    const validPdf = new File([new Uint8Array(1024)], "summary.pdf", {
      type: "application/pdf",
    });
    expect(validateConsultationDocumentFile(validPdf).valid).toBe(true);

    const badType = new File(["hello"], "notes.txt", { type: "text/plain" });
    const badRes = validateConsultationDocumentFile(badType);
    expect(badRes.valid).toBe(false);
    expect(badRes.error).toMatch(/only pdf, jpeg, or png/i);

    const hugeFile = {
      name: "huge-scan.pdf",
      type: "application/pdf",
      size: 10 * 1024 * 1024 + 5,
    } as File;
    const sizeRes = validateConsultationDocumentFile(hugeFile);
    expect(sizeRes.valid).toBe(false);
    expect(sizeRes.error).toMatch(/10 mb/i);
  });
});
