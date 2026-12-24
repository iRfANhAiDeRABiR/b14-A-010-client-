import { DEV_PREVIEW_RESERVATION_TTL_MS } from "@/constants/appointment";
import type {
  AppointmentGroupCounts,
  AppointmentMeetingAccess,
  AppointmentRecord,
  CreateAppointmentPayload,
  PatientAppointmentFilters,
  PatientAppointmentsResponse,
} from "@/features/appointments/types/appointment.types";
import {
  addDaysToDateString,
  getDhakaTodayDateString,
} from "@/features/appointments/utils/availability.utils";
import { getSlotDateInDhaka } from "@/features/appointments/utils/booking.utils";
import {
  getDemoDoctorDetail,
  getDemoDoctorSlotById,
} from "@/features/doctors/fixtures/demo-doctor-details";
import { DEMO_CATALOG_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";
import type { PatientAnalyticsSummary } from "@/features/patient/types/patient.types";
import type {
  ConsultationNoteDocument,
  PrescriptionRecord,
} from "@/features/prescriptions/types/prescription.types";
import type {
  SubmitReviewPayload,
  SubmittedPatientReview,
} from "@/features/reviews/types/review.types";
import { ApiClientError } from "@/lib/api";

/**
 * Isolated development-only in-memory preview store for booking, patient dashboard,
 * prescriptions, consultation notes, and reviews.
 * NEVER active in production (guarded by isDevelopmentDemoModeEnabled()).
 * NEVER writes private patient symptoms or bookings to localStorage.
 */

const devAppointments = new Map<string, AppointmentRecord>();
const devIdempotencyIndex = new Map<string, string>();
const devReservedSlots = new Set<string>();
const devPrescriptions = new Map<string, PrescriptionRecord>();
const devNotes = new Map<string, ConsultationNoteDocument[]>();
let demoSeeded = false;

function ensureDemoSeeded(): void {
  if (demoSeeded) {
    return;
  }
  demoSeeded = true;

  const now = Date.now();
  const today = getDhakaTodayDateString();
  const tomorrow = addDaysToDateString(today, 1);
  const in3Days = addDaysToDateString(today, 3);
  const in5Days = addDaysToDateString(today, 5);
  const daysAgo3 = addDaysToDateString(today, -3);
  const daysAgo9 = addDaysToDateString(today, -9);
  const daysAgo18 = addDaysToDateString(today, -18);
  const daysAgo26 = addDaysToDateString(today, -26);

  const d0 = DEMO_CATALOG_DOCTORS[0];
  const d1 = DEMO_CATALOG_DOCTORS[1];
  const d2 = DEMO_CATALOG_DOCTORS[2];
  const d3 = DEMO_CATALOG_DOCTORS[3];
  const d4 = DEMO_CATALOG_DOCTORS[4];
  const d5 = DEMO_CATALOG_DOCTORS[5];

  const makeDoctorSummary = (doc: (typeof DEMO_CATALOG_DOCTORS)[number]) => ({
    id: doc.id,
    name: doc.fullName,
    departmentName: doc.department.name,
    departmentSlug: doc.department.slug,
    profileImage: doc.profileImage,
    qualifications: doc.qualifications,
    registrationNumber: doc.isVerified ? "BMDC-DEV-PREVIEW" : null,
    isVerified: doc.isVerified,
    clinicId: doc.clinic.id,
    clinicName: doc.clinic.name,
    clinicCity: doc.clinic.city,
    clinicAddress: `${doc.clinic.name}, ${doc.clinic.city}`,
    clinicCoordinates: { lat: 23.7509, lng: 90.3842 },
  });

  const seeds: AppointmentRecord[] = [
    // 1. Confirmed Online Consultation (Next appointment — joinable)
    {
      id: "preview-apt-confirmed-online-1",
      appointmentReference: "CS-DEV-9001",
      slotId: `preview-slot-${d0.id}-${tomorrow}-online-1`,
      doctor: makeDoctorSummary(d0),
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      consultationProgress: "Pending",
      consultationMode: "Online",
      consultationFee: d0.consultationFee ?? 1500,
      currency: "BDT",
      startAt: `${tomorrow}T10:30:00+06:00`,
      endAt: `${tomorrow}T11:00:00+06:00`,
      symptoms: "Synthetic development preview note: follow-up checkup discussion.",
      medicalHistory: "Synthetic preview history entry (non-clinical).",
      paymentId: "preview-pay-9001",
      transactionId: "CS-SSL-DEV-9001",
      paidAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
      confirmedAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
      canJoin: true,
      canCancel: false,
      hasPrescription: false,
      hasConsultationNotes: false,
      hasReview: false,
      createdAt: new Date(now - 4 * 60 * 60 * 1000).toISOString(),
      serverTime: new Date(now).toISOString(),
      isDemoPreview: true,
    },
    // 2. Confirmed In-Person Consultation (with clinic directions)
    {
      id: "preview-apt-confirmed-inperson-2",
      appointmentReference: "CS-DEV-9002",
      slotId: `preview-slot-${d1.id}-${in3Days}-in-person-2`,
      doctor: makeDoctorSummary(d1),
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      consultationProgress: "Pending",
      consultationMode: "In-Person",
      consultationFee: d1.consultationFee ?? 1400,
      currency: "BDT",
      startAt: `${in3Days}T14:00:00+06:00`,
      endAt: `${in3Days}T14:30:00+06:00`,
      clinicId: d1.clinic.id,
      clinicName: d1.clinic.name,
      clinicCity: d1.clinic.city,
      clinicAddress: `${d1.clinic.name}, ${d1.clinic.city}`,
      clinicCoordinates: { lat: 23.7925, lng: 90.4078 },
      arrivalInstructions: "Please arrive 15 minutes before your scheduled slot at the Outpatient Reception.",
      symptoms: "Synthetic preview note: scheduled in-person consultation.",
      paymentId: "preview-pay-9002",
      transactionId: "CS-SSL-DEV-9002",
      paidAt: new Date(now - 24 * 60 * 60 * 1000).toISOString(),
      confirmedAt: new Date(now - 24 * 60 * 60 * 1000).toISOString(),
      canJoin: false,
      canCancel: false,
      createdAt: new Date(now - 25 * 60 * 60 * 1000).toISOString(),
      serverTime: new Date(now).toISOString(),
      isDemoPreview: true,
    },
    // 3. Pending Unpaid Active Reservation (Payment Recovery + Cancellation eligible)
    {
      id: "preview-apt-pending-1",
      appointmentReference: "CS-DEV-9003",
      slotId: `preview-slot-${d2.id}-${in5Days}-online-2`,
      doctor: makeDoctorSummary(d2),
      appointmentStatus: "Pending",
      paymentStatus: "Unpaid",
      consultationProgress: "Pending",
      consultationMode: "Online",
      consultationFee: d2.consultationFee ?? 1000,
      currency: "BDT",
      startAt: `${in5Days}T18:30:00+06:00`,
      endAt: `${in5Days}T19:00:00+06:00`,
      symptoms: "Synthetic preview note: unpaid pending reservation.",
      reservationExpiresAt: new Date(now + 9 * 60 * 1000).toISOString(),
      canCancel: true,
      canJoin: false,
      createdAt: new Date(now - 60 * 1000).toISOString(),
      serverTime: new Date(now).toISOString(),
      isDemoPreview: true,
    },
    // 4. Consultation In-Progress (Online)
    {
      id: "preview-apt-inprogress-4",
      appointmentReference: "CS-DEV-9004",
      slotId: `preview-slot-${d3.id}-${today}-online-1`,
      doctor: makeDoctorSummary(d3),
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      consultationProgress: "In-Progress",
      consultationMode: "Online",
      consultationFee: d3.consultationFee ?? 1200,
      currency: "BDT",
      startAt: `${today}T16:00:00+06:00`,
      endAt: `${today}T16:30:00+06:00`,
      symptoms: "Synthetic preview note: ongoing telehealth consultation.",
      paymentId: "preview-pay-9004",
      transactionId: "CS-SSL-DEV-9004",
      paidAt: new Date(now - 6 * 60 * 60 * 1000).toISOString(),
      confirmedAt: new Date(now - 6 * 60 * 60 * 1000).toISOString(),
      startedAt: new Date(now - 5 * 60 * 1000).toISOString(),
      canJoin: true,
      canCancel: false,
      createdAt: new Date(now - 7 * 60 * 60 * 1000).toISOString(),
      serverTime: new Date(now).toISOString(),
      isDemoPreview: true,
    },
    // 5. Completed with Prescription, Consultation Notes & Eligible for Review
    {
      id: "preview-apt-completed-5",
      appointmentReference: "CS-DEV-9005",
      slotId: `preview-slot-${d0.id}-${daysAgo3}-online-1`,
      doctor: makeDoctorSummary(d0),
      appointmentStatus: "Completed",
      paymentStatus: "Paid",
      consultationProgress: "Completed",
      consultationMode: "Online",
      consultationFee: d0.consultationFee ?? 1500,
      currency: "BDT",
      startAt: `${daysAgo3}T11:00:00+06:00`,
      endAt: `${daysAgo3}T11:30:00+06:00`,
      symptoms: "Synthetic preview note: completed follow-up review.",
      paymentId: "preview-pay-9005",
      transactionId: "CS-SSL-DEV-9005",
      paidAt: new Date(now - 4 * 24 * 60 * 60 * 1000).toISOString(),
      confirmedAt: new Date(now - 4 * 24 * 60 * 60 * 1000).toISOString(),
      startedAt: new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: new Date(now - 3 * 24 * 60 * 60 * 1000 + 25 * 60 * 1000).toISOString(),
      prescriptionIssuedAt: new Date(now - 3 * 24 * 60 * 60 * 1000 + 35 * 60 * 1000).toISOString(),
      hasPrescription: true,
      hasConsultationNotes: true,
      hasReview: false,
      canReview: true,
      canCancel: false,
      createdAt: new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString(),
      serverTime: new Date(now).toISOString(),
      isDemoPreview: true,
    },
    // 6. Completed with Existing Review (no prescription)
    {
      id: "preview-apt-completed-reviewed-6",
      appointmentReference: "CS-DEV-9006",
      slotId: `preview-slot-${d4.id}-${daysAgo9}-in-person-1`,
      doctor: makeDoctorSummary(d4),
      appointmentStatus: "Completed",
      paymentStatus: "Paid",
      consultationProgress: "Completed",
      consultationMode: "In-Person",
      consultationFee: d4.consultationFee ?? 1200,
      currency: "BDT",
      startAt: `${daysAgo9}T15:00:00+06:00`,
      endAt: `${daysAgo9}T15:30:00+06:00`,
      clinicId: d4.clinic.id,
      clinicName: d4.clinic.name,
      clinicCity: d4.clinic.city,
      clinicAddress: `${d4.clinic.name}, ${d4.clinic.city}`,
      paymentId: "preview-pay-9006",
      transactionId: "CS-SSL-DEV-9006",
      paidAt: new Date(now - 10 * 24 * 60 * 60 * 1000).toISOString(),
      confirmedAt: new Date(now - 10 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: new Date(now - 9 * 24 * 60 * 60 * 1000).toISOString(),
      hasPrescription: false,
      hasConsultationNotes: false,
      hasReview: true,
      canReview: false,
      review: {
        id: "preview-rev-9006",
        rating: 5,
        comment: "Very thorough consultation and clear follow-up explanation.",
        createdAt: new Date(now - 8 * 24 * 60 * 60 * 1000).toISOString(),
      },
      createdAt: new Date(now - 11 * 24 * 60 * 60 * 1000).toISOString(),
      serverTime: new Date(now).toISOString(),
      isDemoPreview: true,
    },
    // 7. Cancelled Reservation
    {
      id: "preview-apt-cancelled-7",
      appointmentReference: "CS-DEV-9007",
      slotId: `preview-slot-${d5.id}-${daysAgo18}-online-1`,
      doctor: makeDoctorSummary(d5),
      appointmentStatus: "Cancelled",
      paymentStatus: "Unpaid",
      consultationProgress: "Pending",
      consultationMode: "Online",
      consultationFee: d5.consultationFee ?? 900,
      currency: "BDT",
      startAt: `${daysAgo18}T19:00:00+06:00`,
      endAt: `${daysAgo18}T19:30:00+06:00`,
      cancelledAt: new Date(now - 18 * 24 * 60 * 60 * 1000).toISOString(),
      canCancel: false,
      createdAt: new Date(now - 19 * 24 * 60 * 60 * 1000).toISOString(),
      serverTime: new Date(now).toISOString(),
      isDemoPreview: true,
    },
    // 8. Expired Pending Hold
    {
      id: "preview-apt-expired-8",
      appointmentReference: "CS-DEV-9008",
      slotId: `preview-slot-${d2.id}-${in3Days}-in-person-3`,
      doctor: makeDoctorSummary(d2),
      appointmentStatus: "Pending",
      paymentStatus: "Unpaid",
      consultationProgress: "Pending",
      consultationMode: "In-Person",
      consultationFee: d2.consultationFee ?? 1000,
      currency: "BDT",
      startAt: `${in3Days}T11:30:00+06:00`,
      endAt: `${in3Days}T12:00:00+06:00`,
      reservationExpiresAt: new Date(now - 15 * 60 * 1000).toISOString(),
      canCancel: false,
      createdAt: new Date(now - 30 * 60 * 1000).toISOString(),
      serverTime: new Date(now).toISOString(),
      isDemoPreview: true,
    },
    // 9–12. Additional Completed Consultations to exercise pagination across pages 1 & 2
    ...([0, 1, 2, 3] as const).map((offset) => {
      const doc = DEMO_CATALOG_DOCTORS[(offset + 2) % DEMO_CATALOG_DOCTORS.length];
      const dateStr = addDaysToDateString(daysAgo26, -offset * 4);
      return {
        id: `preview-apt-history-${offset + 9}`,
        appointmentReference: `CS-DEV-90${offset + 9}`,
        slotId: `preview-slot-${doc.id}-${dateStr}-online-1`,
        doctor: makeDoctorSummary(doc),
        appointmentStatus: "Completed" as const,
        paymentStatus: "Paid" as const,
        consultationProgress: "Completed" as const,
        consultationMode: offset % 2 === 0 ? ("Online" as const) : ("In-Person" as const),
        consultationFee: doc.consultationFee ?? 1000,
        currency: "BDT",
        startAt: `${dateStr}T10:00:00+06:00`,
        endAt: `${dateStr}T10:30:00+06:00`,
        paymentId: `preview-pay-90${offset + 9}`,
        transactionId: `CS-SSL-DEV-90${offset + 9}`,
        paidAt: new Date(now - (27 + offset * 4) * 24 * 60 * 60 * 1000).toISOString(),
        confirmedAt: new Date(now - (27 + offset * 4) * 24 * 60 * 60 * 1000).toISOString(),
        completedAt: new Date(now - (26 + offset * 4) * 24 * 60 * 60 * 1000).toISOString(),
        hasPrescription: false,
        hasConsultationNotes: false,
        hasReview: false,
        canReview: true,
        createdAt: new Date(now - (28 + offset * 4) * 24 * 60 * 60 * 1000).toISOString(),
        serverTime: new Date(now).toISOString(),
        isDemoPreview: true,
      };
    }),
  ];

  for (const record of seeds) {
    devAppointments.set(record.id, record);
  }

  // Clearly synthetic non-clinical development fixture prescription & notes for #5
  devPrescriptions.set("preview-apt-completed-5", {
    id: "preview-rx-9005",
    appointmentId: "preview-apt-completed-5",
    appointmentReference: "CS-DEV-9005",
    issuedAt: new Date(now - 3 * 24 * 60 * 60 * 1000 + 35 * 60 * 1000).toISOString(),
    doctor: {
      id: d0.id,
      name: d0.fullName,
      qualifications: d0.qualifications,
      registrationNumber: "BMDC-DEV-PREVIEW",
      departmentName: d0.department.name,
      clinicName: d0.clinic.name,
    },
    patient: {
      name: "Preview Patient",
    },
    diagnosisSummary:
      "Development preview placeholder only (non-clinical demonstration data).",
    medications: [
      {
        name: "Sample Placeholder Item A (Non-Clinical Preview)",
        dosage: "As recorded by assigned clinician",
        frequency: "Per provider instructions",
        duration: "Preview duration",
        instructions: "Synthetic development placeholder — not medical advice.",
      },
    ],
    clinicalInstructions:
      "Synthetic development preview instructions demonstrating the structured CareSync digital prescription layout.",
    followUpGuidance: "Follow up through CareSync as advised by your specialist.",
    downloadAvailable: true,
    isDemoPreview: true,
  });

  devNotes.set("preview-apt-completed-5", [
    {
      id: "preview-note-9005-1",
      appointmentId: "preview-apt-completed-5",
      displayName: "Consultation-Summary-CS-DEV-9005.pdf",
      issuedAt: new Date(now - 3 * 24 * 60 * 60 * 1000 + 40 * 60 * 1000).toISOString(),
      mimeType: "application/pdf",
      fileSize: 48_200,
      doctorName: d0.fullName,
      summary: "Synthetic non-clinical consultation note document for preview testing.",
      isDemoPreview: true,
    },
  ]);
}

function extractDoctorIdFromDemoSlot(slotId: string): string | null {
  const match =
    /^preview-slot-(.+)-(\d{4}-\d{2}-\d{2})-(online|in-person)-\d+$/.exec(slotId);
  return match?.[1] ?? null;
}

export function createDemoReservation(
  payload: CreateAppointmentPayload,
  idempotencyKey: string
): AppointmentRecord {
  ensureDemoSeeded();

  const existingId = devIdempotencyIndex.get(idempotencyKey);
  if (existingId) {
    const existing = devAppointments.get(existingId);
    if (existing) {
      return existing;
    }
  }

  if (devReservedSlots.has(payload.slotId)) {
    throw new ApiClientError({
      status: 409,
      code: "SLOT_ALREADY_BOOKED",
      message: "This appointment slot is no longer available",
    });
  }

  const doctorId = extractDoctorIdFromDemoSlot(payload.slotId);
  const slot = doctorId
    ? getDemoDoctorSlotById(doctorId, payload.slotId)
    : null;
  const doctor = doctorId ? getDemoDoctorDetail(doctorId) : null;

  if (!slot || !doctor || slot.status !== "available") {
    throw new ApiClientError({
      status: 409,
      code: "SLOT_UNAVAILABLE",
      message: "This appointment slot is no longer available",
    });
  }

  const now = Date.now();
  const id = `preview-apt-${now.toString(36)}`;
  const refSuffix = Math.floor(1000 + Math.random() * 9000);
  const record: AppointmentRecord = {
    id,
    appointmentReference: `CS-DEV-${refSuffix}`,
    slotId: slot.id,
    doctor: {
      id: doctor.id,
      name: doctor.fullName,
      departmentName: doctor.department.name,
      profileImage: doctor.profileImage,
      qualifications: doctor.qualifications,
      isVerified: doctor.isVerified,
      clinicId: doctor.clinic.id,
      clinicName: doctor.clinic.name,
      clinicCity: doctor.clinic.city,
      clinicAddress: doctor.clinic.address,
    },
    appointmentStatus: "Pending",
    paymentStatus: "Unpaid",
    consultationProgress: "Pending",
    consultationMode: slot.consultationMode,
    consultationFee: slot.consultationFee,
    currency: "BDT",
    startAt: slot.startAt,
    endAt: slot.endAt,
    clinicId: doctor.clinic.id,
    clinicName: slot.clinicName ?? doctor.clinic.name,
    clinicAddress: slot.clinicAddress ?? doctor.clinic.address,
    clinicCity: doctor.clinic.city,
    symptoms: payload.symptoms,
    medicalHistory: payload.medicalHistory,
    reservationExpiresAt: new Date(
      now + DEV_PREVIEW_RESERVATION_TTL_MS
    ).toISOString(),
    serverTime: new Date(now).toISOString(),
    createdAt: new Date(now).toISOString(),
    canCancel: true,
    isDemoPreview: true,
  };

  devAppointments.set(id, record);
  devIdempotencyIndex.set(idempotencyKey, id);
  devReservedSlots.add(slot.id);
  return record;
}

export function getDemoReservationById(
  appointmentId: string
): AppointmentRecord | null {
  ensureDemoSeeded();
  const existing = devAppointments.get(appointmentId);
  if (!existing) {
    return null;
  }
  return {
    ...existing,
    serverTime: new Date().toISOString(),
  };
}

export function cancelDemoReservation(appointmentId: string): AppointmentRecord {
  ensureDemoSeeded();
  const existing = devAppointments.get(appointmentId);
  if (!existing) {
    throw new ApiClientError({
      status: 404,
      code: "NOT_FOUND",
      message: "Appointment reservation could not be found.",
    });
  }

  if (
    existing.paymentStatus === "Paid" ||
    existing.appointmentStatus === "Confirmed" ||
    existing.appointmentStatus === "Completed"
  ) {
    throw new ApiClientError({
      status: 409,
      code: "ALREADY_CONFIRMED",
      message:
        "This appointment can no longer be cancelled because its status has changed.",
    });
  }

  const cancelled: AppointmentRecord = {
    ...existing,
    appointmentStatus: "Cancelled",
    canCancel: false,
    cancelledAt: new Date().toISOString(),
    serverTime: new Date().toISOString(),
  };

  devAppointments.set(appointmentId, cancelled);
  devReservedSlots.delete(existing.slotId);
  return cancelled;
}

export function queryDemoPatientAppointments(
  filters: PatientAppointmentFilters
): PatientAppointmentsResponse {
  ensureDemoSeeded();
  const nowIso = new Date().toISOString();
  const all = Array.from(devAppointments.values()).map((item) => ({
    ...item,
    serverTime: nowIso,
  }));

  const counts: AppointmentGroupCounts = {
    all: all.length,
    upcoming: all.filter(
      (a) =>
        a.appointmentStatus === "Confirmed" &&
        a.consultationProgress !== "Completed"
    ).length,
    pending_payment: all.filter(
      (a) => a.appointmentStatus === "Pending" && a.paymentStatus === "Unpaid"
    ).length,
    completed: all.filter((a) => a.appointmentStatus === "Completed").length,
    cancelled: all.filter((a) => a.appointmentStatus === "Cancelled").length,
  };

  let filtered = all;

  if (filters.group === "upcoming") {
    filtered = filtered.filter(
      (a) =>
        a.appointmentStatus === "Confirmed" &&
        a.consultationProgress !== "Completed"
    );
  } else if (filters.group === "pending_payment") {
    filtered = filtered.filter(
      (a) => a.appointmentStatus === "Pending" && a.paymentStatus === "Unpaid"
    );
  } else if (filters.group === "completed") {
    filtered = filtered.filter((a) => a.appointmentStatus === "Completed");
  } else if (filters.group === "cancelled") {
    filtered = filtered.filter((a) => a.appointmentStatus === "Cancelled");
  }

  if (filters.status) {
    filtered = filtered.filter((a) => a.appointmentStatus === filters.status);
  }
  if (filters.paymentStatus) {
    filtered = filtered.filter((a) => a.paymentStatus === filters.paymentStatus);
  }
  if (filters.mode) {
    filtered = filtered.filter((a) => a.consultationMode === filters.mode);
  }
  if (filters.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    filtered = filtered.filter(
      (a) =>
        a.doctor.name.toLowerCase().includes(q) ||
        a.appointmentReference.toLowerCase().includes(q) ||
        (a.doctor.departmentName ?? "").toLowerCase().includes(q)
    );
  }
  if (filters.dateFrom) {
    filtered = filtered.filter((a) => {
      const d = getSlotDateInDhaka(a.startAt);
      return d ? d >= filters.dateFrom! : false;
    });
  }
  if (filters.dateTo) {
    filtered = filtered.filter((a) => {
      const d = getSlotDateInDhaka(a.startAt);
      return d ? d <= filters.dateTo! : false;
    });
  }

  const sorted = [...filtered].sort((a, b) => {
    const timeA = new Date(a.startAt).getTime();
    const timeB = new Date(b.startAt).getTime();
    if (filters.sort === "oldest") {
      return timeA - timeB;
    }
    if (filters.sort === "recent") {
      return timeB - timeA;
    }
    // upcoming first: Confirmed/Pending future first, then recent history
    const activeScore = (item: AppointmentRecord) =>
      item.appointmentStatus === "Confirmed"
        ? 0
        : item.appointmentStatus === "Pending"
          ? 1
          : 2;
    const diff = activeScore(a) - activeScore(b);
    return diff !== 0 ? diff : timeA - timeB;
  });

  const total = sorted.length;
  const totalPages = total > 0 ? Math.ceil(total / filters.limit) : 0;
  const start = (filters.page - 1) * filters.limit;

  return {
    success: true,
    message: "Preview appointments loaded.",
    data: sorted.slice(start, start + filters.limit),
    meta: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages,
      hasNextPage: filters.page < totalPages,
      hasPrevPage: filters.page > 1,
    },
    counts,
  };
}

export function getDemoPatientAnalytics(
  savedCount = 0
): PatientAnalyticsSummary {
  ensureDemoSeeded();
  const nowIso = new Date().toISOString();
  const all = Array.from(devAppointments.values()).map((a) => ({
    ...a,
    serverTime: nowIso,
  }));

  const confirmedUpcoming = all
    .filter(
      (a) =>
        a.appointmentStatus === "Confirmed" &&
        a.consultationProgress !== "Completed"
    )
    .sort(
      (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
    );

  const pendingUnpaid = all.filter(
    (a) =>
      a.appointmentStatus === "Pending" &&
      a.paymentStatus === "Unpaid" &&
      (!a.reservationExpiresAt ||
        new Date(a.reservationExpiresAt).getTime() > Date.now())
  );

  const completed = all
    .filter((a) => a.appointmentStatus === "Completed")
    .sort(
      (a, b) => new Date(b.startAt).getTime() - new Date(a.startAt).getTime()
    );

  const totalPaidAmount = all
    .filter((a) => a.paymentStatus === "Paid")
    .reduce((sum, a) => sum + a.consultationFee, 0);

  return {
    upcomingAppointments: confirmedUpcoming.length,
    completedAppointments: completed.length,
    totalPaidAmount,
    savedSpecialists: savedCount,
    pendingPayments: pendingUnpaid.length,
    nextAppointment: confirmedUpcoming[0] ?? pendingUnpaid[0] ?? null,
    upcomingList: [...confirmedUpcoming, ...pendingUnpaid].slice(0, 4),
    recentAppointments: completed.slice(0, 4),
  };
}

export function getDemoAppointmentMeeting(
  appointmentId: string
): AppointmentMeetingAccess {
  ensureDemoSeeded();
  const record = devAppointments.get(appointmentId);
  if (!record || record.consultationMode !== "Online") {
    return {
      available: false,
      status: "unavailable",
      message: "Online meeting access is not available for this appointment.",
    };
  }
  if (record.appointmentStatus === "Completed") {
    return {
      available: false,
      status: "completed",
      message: "This consultation has been completed.",
    };
  }
  if (record.appointmentStatus !== "Confirmed" || !record.canJoin) {
    return {
      available: false,
      status: "not_yet_available",
      message:
        "The consultation link will become available when permitted by the provider.",
    };
  }
  return {
    available: false,
    status:
      record.consultationProgress === "In-Progress" ? "in_progress" : "upcoming",
    meetingUrl: null,
    providerName: "CareSync Telehealth",
    message:
      "Development preview mode: live video meeting rooms activate once the Express backend and video provider are connected.",
  };
}

export function getDemoPrescription(
  appointmentId: string
): PrescriptionRecord | null {
  ensureDemoSeeded();
  return devPrescriptions.get(appointmentId) ?? null;
}

export function getDemoConsultationNotes(
  appointmentId: string
): ConsultationNoteDocument[] {
  ensureDemoSeeded();
  return devNotes.get(appointmentId) ?? [];
}

export function submitDemoReview(
  appointmentId: string,
  payload: SubmitReviewPayload
): SubmittedPatientReview {
  ensureDemoSeeded();
  const record = devAppointments.get(appointmentId);
  if (!record || record.appointmentStatus !== "Completed") {
    throw new ApiClientError({
      status: 400,
      message: "Reviews can only be submitted for completed consultations.",
    });
  }
  if (record.hasReview || record.review) {
    throw new ApiClientError({
      status: 409,
      code: "DUPLICATE_REVIEW",
      message: "You have already submitted a review for this appointment.",
    });
  }

  const created: SubmittedPatientReview = {
    id: `preview-rev-${Date.now().toString(36)}`,
    appointmentId,
    doctorId: record.doctor.id,
    rating: payload.rating,
    comment: payload.comment?.trim() || null,
    createdAt: new Date().toISOString(),
  };

  devAppointments.set(appointmentId, {
    ...record,
    hasReview: true,
    canReview: false,
    review: {
      id: created.id,
      rating: created.rating,
      comment: created.comment,
      createdAt: created.createdAt,
    },
  });

  return created;
}

export function createSyntheticPreviewDocumentBlob(title: string): Blob {
  const content = [
    "CareSync Development Preview Document (Non-Clinical Placeholder)",
    "================================================================",
    `Document: ${title}`,
    "Generated exclusively for isolated frontend download testing.",
    "Real medical PDFs are served securely from the Express.js backend.",
  ].join("\n");

  return new Blob([content], { type: "application/pdf" });
}
