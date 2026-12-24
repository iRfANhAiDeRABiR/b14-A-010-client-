import {
  DEFAULT_QUEUE_LIMIT,
  DEFAULT_QUEUE_PAGE,
} from "@/constants/consultations";
import type { AppointmentMeetingAccess } from "@/features/appointments/types/appointment.types";
import type {
  ConsultationNotesTextRecord,
  SaveConsultationNotesPayload,
} from "@/features/consultation-notes/types/consultation-notes.types";
import type {
  OperatorAppointmentQueueItem,
  OperatorAppointmentsResponse,
  OperatorConsultationDetail,
  OperatorQueueFilters,
  OperatorQueueSummary,
  UpdateAttendancePayload,
  UpdateConsultationProgressPayload,
} from "@/features/consultations/types/consultation.types";
import type {
  ConsultationNoteDocument,
  PrescriptionPayload,
  PrescriptionRecord,
} from "@/features/prescriptions/types/prescription.types";
import { getDemoOperatorProfile } from "@/features/schedule/fixtures/demo-schedule";
import {
  addDaysToDateString,
  dhakaDateTimeToUtcIso,
  getDhakaTodayDateString,
  getSlotDateInDhaka,
} from "@/features/schedule/utils/schedule-date.utils";
import { ApiClientError } from "@/lib/api";

/**
 * Isolated development-only in-memory preview fixtures for Doctor Patient Queue,
 * Consultations, Attendance, Digital Prescriptions & Consultation Documents.
 *
 * Strictly inactive in production and tests (guarded by `isDevelopmentDemoModeEnabled()`).
 * Uses ONLY synthetic non-clinical placeholder strings (zero real medical records).
 */

type ExtendedDemoConsultation = OperatorConsultationDetail;

const demoConsultationsMap = new Map<string, ExtendedDemoConsultation>();
const demoPrescriptionsMap = new Map<string, PrescriptionRecord>();
const demoDocumentsMap = new Map<string, ConsultationNoteDocument[]>();
let demoQueueSeeded = false;

export const DEMO_UNAUTHORIZED_APPOINTMENT_ID = "preview-apt-unauthorized";

function buildDoctorInfoFromProfile() {
  const profile = getDemoOperatorProfile();
  return {
    id: profile.id || "preview-doc-cardiology-1",
    name: "Dr. Ayesha Rahman",
    professionalTitle: profile.professionalTitle,
    qualifications: (profile.qualifications ?? []).map((q) => q.degree),
    registrationNumber: profile.registrationNumber,
    departmentName: profile.departmentName,
    clinicId: profile.clinicId ?? null,
    clinicName: profile.clinicName ?? null,
    clinicAddress: profile.clinicAddress ?? null,
    clinicCity: profile.city ?? null,
  };
}

function ensureDemoQueueSeeded(): void {
  if (demoQueueSeeded) {
    return;
  }
  demoQueueSeeded = true;

  const today = getDhakaTodayDateString();
  const yesterday = addDaysToDateString(today, -1);
  const tomorrow = addDaysToDateString(today, 1);
  const in2Days = addDaysToDateString(today, 2);
  const in3Days = addDaysToDateString(today, 3);
  const doctor = buildDoctorInfoFromProfile();
  const now = Date.now();

  const syntheticNames = [
    "Nusrat Jahan",
    "Tanvir Ahmed",
    "Farhana Yasmin",
    "Mahmudul Hasan",
    "Sadia Afrin",
    "Kamrul Islam",
    "Tasnim Tabassum",
    "Rafiqul Karim",
    "Mehedi Chowdhury",
    "Nabila Sultana",
    "Ariful Haque",
    "Samira Rahman",
    "Imran Hossain",
    "Sabrina Akter",
    "Jubayer Alom",
    "Maliha Tabassum",
    "Shafiqul Bari",
    "Tahmidul Alam",
  ];

  interface SeedSpec {
    id: string;
    ref: string;
    slotId: string;
    patientIdx: number;
    dateStr: string;
    startHHmm: string;
    endHHmm: string;
    mode: "Online" | "In-Person";
    appointmentStatus: "Confirmed" | "Completed" | "Cancelled" | "Pending";
    paymentStatus: "Paid" | "Unpaid";
    progress: "Pending" | "In-Progress" | "Completed";
    attendance: "Not Marked" | "Present" | "Absent";
    symptoms: string;
    history?: string;
    withRx?: boolean;
    withDoc?: boolean;
    startedMinutesAgo?: number;
  }

  const specs: SeedSpec[] = [
    // Today (7 appointments aligning with preview-op-slot-p0-*)
    {
      id: "preview-apt-preview-op-slot-p0-1",
      ref: "CS-Q-1001",
      slotId: "preview-op-slot-p0-1",
      patientIdx: 0,
      dateStr: today,
      startHHmm: "09:15",
      endHHmm: "09:45",
      mode: "Online",
      appointmentStatus: "Completed",
      paymentStatus: "Paid",
      progress: "Completed",
      attendance: "Present",
      symptoms:
        "Synthetic preview intake: mild evening fatigue & general checkup follow-up (English + বাংলা স্যাম্পল টেক্সট).",
      history: "Synthetic test history: previous routine checkup last quarter.",
      withRx: true,
      withDoc: true,
    },
    {
      id: "preview-apt-preview-op-slot-p0-2",
      ref: "CS-Q-1002",
      slotId: "preview-op-slot-p0-2",
      patientIdx: 1,
      dateStr: today,
      startHHmm: "10:00",
      endHHmm: "10:30",
      mode: "In-Person",
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      progress: "In-Progress",
      attendance: "Present",
      startedMinutesAgo: 9,
      symptoms:
        "Synthetic preview intake: follow-up discussion for routine checkup.",
      history: "Synthetic test history: recorded previous clinic visit.",
    },
    {
      id: "preview-apt-preview-op-slot-p0-3",
      ref: "CS-Q-1003",
      slotId: "preview-op-slot-p0-3",
      patientIdx: 2,
      dateStr: today,
      startHHmm: "10:45",
      endHHmm: "11:15",
      mode: "In-Person",
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      progress: "Pending",
      attendance: "Present",
      symptoms: "Synthetic preview intake: scheduled morning clinic visit.",
    },
    {
      id: "preview-apt-today-4",
      ref: "CS-Q-1004",
      slotId: "preview-slot-today-4",
      patientIdx: 3,
      dateStr: today,
      startHHmm: "11:30",
      endHHmm: "12:00",
      mode: "Online",
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      progress: "Pending",
      attendance: "Not Marked",
      symptoms: "Synthetic preview intake: first telehealth follow-up request.",
    },
    {
      id: "preview-apt-today-5",
      ref: "CS-Q-1005",
      slotId: "preview-slot-today-5",
      patientIdx: 4,
      dateStr: today,
      startHHmm: "14:00",
      endHHmm: "14:30",
      mode: "Online",
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      progress: "Pending",
      attendance: "Absent",
      symptoms: "Synthetic preview intake: afternoon consultation check.",
    },
    {
      id: "preview-apt-today-6",
      ref: "CS-Q-1006",
      slotId: "preview-slot-today-6",
      patientIdx: 5,
      dateStr: today,
      startHHmm: "15:15",
      endHHmm: "15:45",
      mode: "In-Person",
      appointmentStatus: "Completed",
      paymentStatus: "Paid",
      progress: "Completed",
      attendance: "Present",
      symptoms: "Synthetic preview intake: completed visit without medication.",
      withRx: false,
      withDoc: true,
    },
    {
      id: "preview-apt-today-7",
      ref: "CS-Q-1007",
      slotId: "preview-slot-today-7",
      patientIdx: 6,
      dateStr: today,
      startHHmm: "16:15",
      endHHmm: "16:45",
      mode: "Online",
      appointmentStatus: "Cancelled",
      paymentStatus: "Unpaid",
      progress: "Pending",
      attendance: "Not Marked",
      symptoms: "Synthetic preview intake: cancelled appointment slot.",
    },
    // Yesterday (3 records)
    ...([0, 1, 2] as const).map((i): SeedSpec => ({
      id: `preview-apt-yesterday-${i + 1}`,
      ref: `CS-Q-090${i + 1}`,
      slotId: `preview-op-slot-m1-${i + 1}`,
      patientIdx: 7 + i,
      dateStr: yesterday,
      startHHmm: i === 0 ? "09:15" : i === 1 ? "10:00" : "10:45",
      endHHmm: i === 0 ? "09:45" : i === 1 ? "10:30" : "11:15",
      mode: i % 2 === 0 ? "Online" : "In-Person",
      appointmentStatus: "Completed",
      paymentStatus: "Paid",
      progress: "Completed",
      attendance: "Present",
      symptoms: `Synthetic historical intake entry #${i + 1}.`,
      withRx: i === 0,
      withDoc: true,
    })),
    // Tomorrow (4 records)
    ...([0, 1, 2, 3] as const).map((i): SeedSpec => ({
      id: `preview-apt-tomorrow-${i + 1}`,
      ref: `CS-Q-110${i + 1}`,
      slotId: `preview-op-slot-p1-${i + 1}`,
      patientIdx: 10 + i,
      dateStr: tomorrow,
      startHHmm: ["09:15", "10:00", "14:00", "16:10"][i],
      endHHmm: ["09:45", "10:30", "14:30", "16:55"][i],
      mode: i % 2 === 0 ? "Online" : "In-Person",
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      progress: "Pending",
      attendance: "Not Marked",
      symptoms: `Synthetic future scheduled visit #${i + 1}.`,
    })),
    // Day +2 & Day +3 (4 records -> 18 total)
    ...([0, 1] as const).map((i): SeedSpec => ({
      id: `preview-apt-p2-${i + 1}`,
      ref: `CS-Q-120${i + 1}`,
      slotId: `preview-op-slot-p2-${i + 1}`,
      patientIdx: 14 + i,
      dateStr: in2Days,
      startHHmm: i === 0 ? "10:00" : "14:00",
      endHHmm: i === 0 ? "10:30" : "14:30",
      mode: i === 0 ? "In-Person" : "Online",
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      progress: "Pending",
      attendance: "Not Marked",
      symptoms: `Synthetic future checkup slot #${i + 1}.`,
    })),
    ...([0, 1] as const).map((i): SeedSpec => ({
      id: `preview-apt-p3-${i + 1}`,
      ref: `CS-Q-130${i + 1}`,
      slotId: `preview-op-slot-p3-${i + 1}`,
      patientIdx: 16 + i,
      dateStr: in3Days,
      startHHmm: i === 0 ? "09:15" : "15:00",
      endHHmm: i === 0 ? "09:45" : "15:30",
      mode: i === 0 ? "Online" : "In-Person",
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      progress: "Pending",
      attendance: "Not Marked",
      symptoms: `Synthetic upcoming clinic slot #${i + 1}.`,
    })),
  ];

  specs.forEach((spec, idx) => {
    const startAt = dhakaDateTimeToUtcIso(spec.dateStr, spec.startHHmm);
    const endAt = dhakaDateTimeToUtcIso(spec.dateStr, spec.endHHmm);
    const startedAt = spec.startedMinutesAgo
      ? new Date(now - spec.startedMinutesAgo * 60 * 1000).toISOString()
      : spec.progress === "Completed"
        ? startAt
        : null;
    const completedAt =
      spec.progress === "Completed" ? endAt : null;

  const record: ExtendedDemoConsultation = {
      id: spec.id,
      appointmentReference: spec.ref,
      slotId: spec.slotId,
      version: 1,
      doctor,
      patient: {
        id: `preview-patient-${spec.patientIdx + 1}`,
        name: syntheticNames[spec.patientIdx] ?? `Demo Patient ${idx + 1}`,
        profileImage: null,
        patientReference: `PT-DEV-${201 + spec.patientIdx}`,
      },
      consultationMode: spec.mode,
      consultationFee: spec.mode === "Online" ? 1200 : 1500,
      currency: "BDT",
      startAt,
      endAt,
      appointmentStatus: spec.appointmentStatus,
      paymentStatus: spec.paymentStatus,
      consultationProgress: spec.progress,
      attendance: spec.attendance,
      symptoms: spec.symptoms,
      symptomsSubmittedAt: new Date(now - 12 * 60 * 60 * 1000).toISOString(),
      medicalHistory: spec.history ?? null,
      previousVisits: spec.history
        ? [
            {
              id: `prev-visit-${spec.id}`,
              appointmentReference: "CS-DEV-PRIOR-1",
              visitedAt: yesterday,
              consultationMode: "In-Person",
              summary:
                "Synthetic preview previous authorized visit note (non-clinical test content).",
              doctorName: doctor.name,
              sourceLabel: "CareSync Clinic Record",
            },
          ]
        : [],
      hasPrescription: Boolean(spec.withRx),
      prescriptionStatus: spec.withRx ? "issued" : null,
      prescriptionIssuedAt: spec.withRx ? completedAt : null,
      hasConsultationNotes: Boolean(spec.withDoc),
      createdAt: new Date(now - 48 * 60 * 60 * 1000).toISOString(),
      paidAt:
        spec.paymentStatus === "Paid"
          ? new Date(now - 36 * 60 * 60 * 1000).toISOString()
          : null,
      confirmedAt:
        spec.appointmentStatus !== "Cancelled"
          ? new Date(now - 36 * 60 * 60 * 1000).toISOString()
          : null,
      attendanceMarkedAt:
        spec.attendance !== "Not Marked"
          ? new Date(now - 20 * 60 * 1000).toISOString()
          : null,
      startedAt,
      completedAt,
      cancelledAt:
        spec.appointmentStatus === "Cancelled"
          ? new Date(now - 4 * 60 * 60 * 1000).toISOString()
          : null,
      updatedAt: new Date(now).toISOString(),
      clinicalNotes: spec.withDoc
        ? {
            appointmentId: spec.id,
            consultationSummary:
              "Synthetic educational test summary (non-clinical preview fixture).",
            patientInstructions:
              "Synthetic test follow-up reminder for preview testing.",
            visibility: "patient_visible",
            updatedAt: completedAt ?? new Date(now).toISOString(),
            isDemoPreview: true,
          }
        : null,
      permissions: {
        canMarkAttendance: spec.appointmentStatus === "Confirmed",
        canCorrectAttendance: spec.appointmentStatus === "Confirmed",
        canStartConsultation:
          spec.appointmentStatus === "Confirmed" &&
          spec.paymentStatus === "Paid" &&
          spec.progress === "Pending" &&
          spec.attendance !== "Absent",
        canCompleteConsultation: spec.progress === "In-Progress",
        canAccessMeeting:
          spec.mode === "Online" &&
          spec.appointmentStatus === "Confirmed" &&
          spec.paymentStatus === "Paid",
        canWritePrescription:
          spec.appointmentStatus !== "Cancelled" &&
          spec.paymentStatus === "Paid",
        canIssuePrescription:
          spec.appointmentStatus !== "Cancelled" &&
          spec.paymentStatus === "Paid" &&
          !spec.withRx,
        canEditNotes:
          spec.appointmentStatus !== "Cancelled" &&
          spec.paymentStatus === "Paid",
        canUploadDocuments:
          spec.appointmentStatus !== "Cancelled" &&
          spec.paymentStatus === "Paid",
      },
      isDemoPreview: true,
    };

    demoConsultationsMap.set(spec.id, record);

    if (spec.withRx) {
      demoPrescriptionsMap.set(spec.id, {
        id: `rx-${spec.id}`,
        appointmentId: spec.id,
        appointmentReference: spec.ref,
        prescriptionReference: `RX-DEV-${100 + idx}`,
        status: "issued",
        issuedAt: completedAt ?? new Date(now).toISOString(),
        consultationDate: spec.dateStr,
        consultationMode: spec.mode,
        doctor,
        patient: {
          name: record.patient.name,
          patientReference: record.patient.patientReference,
        },
        clinicalAssessment:
          "Synthetic educational preview assessment (not clinical medical advice).",
        medications: [
          {
            name: "Synthetic Preview Entry A",
            strength: "Sample Strength",
            dose: "Sample Unit",
            frequency: "Sample Schedule",
            duration: "Sample Duration",
            route: "Oral",
            instructions: "Sample placeholder text only",
          },
        ],
        additionalInstructions:
          "Synthetic preview post-visit instructions placeholder.",
        followUpDate: tomorrow,
        followUpInstructions: "Synthetic follow-up test guidance.",
        downloadAvailable: true,
        isDemoPreview: true,
      });
    }

    if (spec.withDoc) {
      demoDocumentsMap.set(spec.id, [
        {
          id: `note-doc-${spec.id}`,
          appointmentId: spec.id,
          displayName: `CareSync-Preview-Summary-${spec.ref}.pdf`,
          issuedAt: completedAt ?? new Date(now).toISOString(),
          mimeType: "application/pdf",
          fileSize: 28412,
          doctorName: doctor.name,
          summary: "Synthetic preview document placeholder for testing downloads.",
          visibility: "patient_visible",
          canDelete: false,
          isDemoPreview: true,
        },
      ]);
    }
  });
}

function toQueueItem(
  detail: ExtendedDemoConsultation
): OperatorAppointmentQueueItem {
  return {
    id: detail.id,
    appointmentReference: detail.appointmentReference,
    slotId: detail.slotId,
    patient: {
      id: detail.patient.id,
      name: detail.patient.name,
      profileImage: detail.patient.profileImage,
    },
    consultationMode: detail.consultationMode,
    startAt: detail.startAt,
    endAt: detail.endAt,
    appointmentStatus: detail.appointmentStatus,
    paymentStatus: detail.paymentStatus,
    consultationProgress: detail.consultationProgress,
    attendance: detail.attendance,
    clinicName: detail.doctor.clinicName,
    canMarkAttendance: detail.permissions?.canMarkAttendance,
    canStartConsultation: detail.permissions?.canStartConsultation,
    hasPrescription: detail.hasPrescription,
    hasConsultationNotes: detail.hasConsultationNotes,
    updatedAt: detail.updatedAt ?? undefined,
    isDemoPreview: true,
  };
}

export function getDemoQueueSummary(date: string): OperatorQueueSummary {
  ensureDemoQueueSeeded();
  const dayRecords = Array.from(demoConsultationsMap.values()).filter(
    (item) => getSlotDateInDhaka(item.startAt) === date
  );
  const scheduled = dayRecords.filter(
    (item) => item.appointmentStatus !== "Cancelled"
  );

  return {
    date,
    scheduledCount: scheduled.length,
    presentCount: scheduled.filter((i) => i.attendance === "Present").length,
    absentCount: scheduled.filter((i) => i.attendance === "Absent").length,
    inProgressCount: scheduled.filter(
      (i) => i.consultationProgress === "In-Progress"
    ).length,
    completedCount: scheduled.filter(
      (i) => i.consultationProgress === "Completed"
    ).length,
    waitingCount: scheduled.filter(
      (i) =>
        i.attendance === "Present" && i.consultationProgress === "Pending"
    ).length,
    remainingCount: scheduled.filter(
      (i) => i.consultationProgress !== "Completed"
    ).length,
  };
}

export function queryDemoQueueAppointments(
  filters: OperatorQueueFilters
): OperatorAppointmentsResponse {
  ensureDemoQueueSeeded();
  const searchTerm = filters.search?.trim().toLowerCase() ?? "";

  const matched = Array.from(demoConsultationsMap.values())
    .filter((item) => getSlotDateInDhaka(item.startAt) === filters.date)
    .filter((item) => {
      if (searchTerm) {
        const matchesName = item.patient.name.toLowerCase().includes(searchTerm);
        const matchesRef = item.appointmentReference
          .toLowerCase()
          .includes(searchTerm);
        if (!matchesName && !matchesRef) {
          return false;
        }
      }
      if (filters.progress && item.consultationProgress !== filters.progress) {
        return false;
      }
      if (filters.attendance && item.attendance !== filters.attendance) {
        return false;
      }
      if (filters.mode && item.consultationMode !== filters.mode) {
        return false;
      }
      if (filters.status && item.appointmentStatus !== filters.status) {
        return false;
      }
      return true;
    })
    .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());

  const page = Math.max(1, filters.page || DEFAULT_QUEUE_PAGE);
  const limit = Math.max(1, filters.limit || DEFAULT_QUEUE_LIMIT);
  const total = matched.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const items = matched.slice(start, start + limit).map(toQueueItem);

  return {
    success: true,
    message: "Loaded development preview queue.",
    data: items,
    meta: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
    summary: getDemoQueueSummary(filters.date),
  };
}

export function getDemoConsultationDetail(
  appointmentId: string
): OperatorConsultationDetail & {
  textNotes?: ConsultationNotesTextRecord | null;
} {
  ensureDemoQueueSeeded();

  if (appointmentId === DEMO_UNAUTHORIZED_APPOINTMENT_ID) {
    throw new ApiClientError({
      status: 403,
      code: "FORBIDDEN",
      message: "You do not have permission to access this record.",
    });
  }

  const found = demoConsultationsMap.get(appointmentId);
  if (!found) {
    throw new ApiClientError({
      status: 404,
      code: "NOT_FOUND",
      message: "The requested consultation record could not be found.",
    });
  }

  return structuredClone(found);
}

export function updateDemoAttendance(
  appointmentId: string,
  payload: UpdateAttendancePayload
): OperatorConsultationDetail {
  ensureDemoQueueSeeded();
  const current = demoConsultationsMap.get(appointmentId);
  if (!current) {
    throw new ApiClientError({
      status: 404,
      code: "NOT_FOUND",
      message: "Appointment not found.",
    });
  }

  if (current.appointmentStatus !== "Confirmed") {
    throw new ApiClientError({
      status: 409,
      code: "ATTENDANCE_LOCKED",
      message: "This appointment is no longer eligible for attendance changes.",
    });
  }

  const nowIso = new Date().toISOString();
  const next: ExtendedDemoConsultation = {
    ...current,
    attendance: payload.attendance,
    attendanceMarkedAt: nowIso,
    updatedAt: nowIso,
    version: Number(current.version ?? 1) + 1,
    permissions: {
      ...current.permissions,
      canStartConsultation:
        current.appointmentStatus === "Confirmed" &&
        current.paymentStatus === "Paid" &&
        current.consultationProgress === "Pending" &&
        payload.attendance !== "Absent",
    },
  };

  demoConsultationsMap.set(appointmentId, next);
  return structuredClone(next);
}

export function updateDemoConsultationProgress(
  appointmentId: string,
  payload: UpdateConsultationProgressPayload
): OperatorConsultationDetail {
  ensureDemoQueueSeeded();
  const current = demoConsultationsMap.get(appointmentId);
  if (!current) {
    throw new ApiClientError({
      status: 404,
      code: "NOT_FOUND",
      message: "Appointment not found.",
    });
  }

  const nowIso = new Date().toISOString();

  if (payload.consultationProgress === "In-Progress") {
    if (
      current.appointmentStatus !== "Confirmed" ||
      current.paymentStatus !== "Paid" ||
      current.consultationProgress !== "Pending"
    ) {
      throw new ApiClientError({
        status: 409,
        code: "INVALID_PROGRESS_TRANSITION",
        message: "This consultation has already been started or is ineligible.",
      });
    }

    const next: ExtendedDemoConsultation = {
      ...current,
      consultationProgress: "In-Progress",
      startedAt: nowIso,
      updatedAt: nowIso,
      version: Number(current.version ?? 1) + 1,
      permissions: {
        ...current.permissions,
        canStartConsultation: false,
        canCompleteConsultation: true,
        canWritePrescription: true,
        canIssuePrescription: !current.hasPrescription,
        canEditNotes: true,
        canUploadDocuments: true,
      },
    };
    demoConsultationsMap.set(appointmentId, next);
    return structuredClone(next);
  }

  if (current.consultationProgress !== "In-Progress") {
    throw new ApiClientError({
      status: 409,
      code: "INVALID_PROGRESS_TRANSITION",
      message: "Start the consultation before marking it completed.",
    });
  }

  const next: ExtendedDemoConsultation = {
    ...current,
    appointmentStatus: "Completed",
    consultationProgress: "Completed",
    completedAt: nowIso,
    updatedAt: nowIso,
    version: Number(current.version ?? 1) + 1,
    permissions: {
      ...current.permissions,
      canMarkAttendance: false,
      canCorrectAttendance: false,
      canStartConsultation: false,
      canCompleteConsultation: false,
      canAccessMeeting: false,
      canWritePrescription: !current.hasPrescription,
      canIssuePrescription: !current.hasPrescription,
      canEditNotes: true,
      canUploadDocuments: true,
    },
  };
  demoConsultationsMap.set(appointmentId, next);
  return structuredClone(next);
}

export function getDemoOperatorPrescription(
  appointmentId: string
): PrescriptionRecord | null {
  ensureDemoQueueSeeded();
  const rx = demoPrescriptionsMap.get(appointmentId);
  return rx ? structuredClone(rx) : null;
}

export function saveDemoPrescriptionDraft(
  appointmentId: string,
  payload: PrescriptionPayload
): PrescriptionRecord {
  ensureDemoQueueSeeded();
  const detail = getDemoConsultationDetail(appointmentId);
  const existing = demoPrescriptionsMap.get(appointmentId);
  if (existing?.status === "issued") {
    throw new ApiClientError({
      status: 409,
      code: "PRESCRIPTION_ALREADY_ISSUED",
      message: "An issued prescription cannot be overwritten as a draft.",
    });
  }

  const nowIso = new Date().toISOString();
  const draft: PrescriptionRecord = {
    id: existing?.id ?? `rx-draft-${appointmentId}`,
    appointmentId,
    appointmentReference: detail.appointmentReference,
    prescriptionReference: existing?.prescriptionReference ?? null,
    status: "draft",
    issuedAt: nowIso,
    updatedAt: nowIso,
    consultationDate: getSlotDateInDhaka(detail.startAt) || undefined,
    consultationMode: detail.consultationMode,
    doctor: detail.doctor,
    patient: {
      name: detail.patient.name,
      patientReference: detail.patient.patientReference,
    },
    clinicalAssessment: payload.clinicalAssessment ?? null,
    diagnosisSummary: payload.clinicalAssessment ?? null,
    medications: payload.medicines.map((m) => ({ ...m })),
    additionalInstructions: payload.additionalInstructions ?? null,
    clinicalInstructions: payload.additionalInstructions ?? null,
    followUpDate: payload.followUpDate ?? null,
    followUpInstructions: payload.followUpInstructions ?? null,
    followUpGuidance: payload.followUpInstructions ?? null,
    downloadAvailable: false,
    isDemoPreview: true,
  };

  demoPrescriptionsMap.set(appointmentId, draft);
  demoConsultationsMap.set(appointmentId, {
    ...detail,
    clinicalNotes: detail.textNotes ?? null,
    prescriptionStatus: "draft",
  });
  return structuredClone(draft);
}

export function issueDemoPrescription(
  appointmentId: string,
  payload: PrescriptionPayload
): PrescriptionRecord {
  ensureDemoQueueSeeded();
  const detail = getDemoConsultationDetail(appointmentId);
  const existing = demoPrescriptionsMap.get(appointmentId);
  if (existing?.status === "issued") {
    throw new ApiClientError({
      status: 409,
      code: "PRESCRIPTION_ALREADY_ISSUED",
      message: "Prescription has already been issued for this consultation.",
    });
  }

  const nowIso = new Date().toISOString();
  const issued: PrescriptionRecord = {
    id: existing?.id ?? `rx-${appointmentId}`,
    appointmentId,
    appointmentReference: detail.appointmentReference,
    prescriptionReference: `RX-DEV-${detail.appointmentReference}`,
    status: "issued",
    issuedAt: nowIso,
    updatedAt: nowIso,
    consultationDate: getSlotDateInDhaka(detail.startAt) || undefined,
    consultationMode: detail.consultationMode,
    doctor: detail.doctor,
    patient: {
      name: detail.patient.name,
      patientReference: detail.patient.patientReference,
    },
    clinicalAssessment: payload.clinicalAssessment ?? null,
    diagnosisSummary: payload.clinicalAssessment ?? null,
    medications: payload.medicines.map((m) => ({ ...m })),
    additionalInstructions: payload.additionalInstructions ?? null,
    clinicalInstructions: payload.additionalInstructions ?? null,
    followUpDate: payload.followUpDate ?? null,
    followUpInstructions: payload.followUpInstructions ?? null,
    followUpGuidance: payload.followUpInstructions ?? null,
    downloadAvailable: true,
    isDemoPreview: true,
  };

  demoPrescriptionsMap.set(appointmentId, issued);
  demoConsultationsMap.set(appointmentId, {
    ...detail,
    clinicalNotes: detail.textNotes ?? null,
    hasPrescription: true,
    prescriptionStatus: "issued",
    prescriptionIssuedAt: nowIso,
    permissions: {
      ...detail.permissions,
      canIssuePrescription: false,
    },
  });
  return structuredClone(issued);
}

export function getDemoOperatorDocuments(
  appointmentId: string
): ConsultationNoteDocument[] {
  ensureDemoQueueSeeded();
  return structuredClone(demoDocumentsMap.get(appointmentId) ?? []);
}

export function saveDemoConsultationNotes(
  appointmentId: string,
  payload: SaveConsultationNotesPayload
): ConsultationNotesTextRecord {
  ensureDemoQueueSeeded();
  const detail = demoConsultationsMap.get(appointmentId);
  if (!detail) {
    throw new ApiClientError({
      status: 404,
      code: "NOT_FOUND",
      message: "Consultation not found.",
    });
  }
  const nowIso = new Date().toISOString();
  const record: ConsultationNotesTextRecord = {
    appointmentId,
    consultationSummary: payload.consultationSummary,
    clinicalObservations: payload.clinicalObservations,
    patientInstructions: payload.patientInstructions,
    followUpNotes: payload.followUpNotes,
    visibility: payload.visibility,
    updatedAt: nowIso,
    isDemoPreview: true,
  };
  demoConsultationsMap.set(appointmentId, {
    ...detail,
    clinicalNotes: record,
    hasConsultationNotes: payload.visibility === "patient_visible" || detail.hasConsultationNotes,
    updatedAt: nowIso,
  });
  return structuredClone(record);
}

export function uploadDemoConsultationDocument(
  appointmentId: string,
  params: { file: File; summary?: string; visibility?: "patient_visible" | "doctor_draft" }
): ConsultationNoteDocument {
  ensureDemoQueueSeeded();
  const detail = demoConsultationsMap.get(appointmentId);
  if (!detail) {
    throw new ApiClientError({
      status: 404,
      code: "NOT_FOUND",
      message: "Consultation not found.",
    });
  }

  const nowIso = new Date().toISOString();
  const doc: ConsultationNoteDocument = {
    id: `note-doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    appointmentId,
    displayName: params.file.name,
    issuedAt: nowIso,
    mimeType: params.file.type || "application/pdf",
    fileSize: params.file.size,
    doctorName: detail.doctor.name,
    summary: params.summary || null,
    visibility: params.visibility ?? "patient_visible",
    canDelete: (params.visibility ?? "patient_visible") === "doctor_draft",
    isDemoPreview: true,
  };

  const currentDocs = demoDocumentsMap.get(appointmentId) ?? [];
  demoDocumentsMap.set(appointmentId, [doc, ...currentDocs]);
  demoConsultationsMap.set(appointmentId, {
    ...detail,
    hasConsultationNotes: true,
    updatedAt: nowIso,
  });
  return structuredClone(doc);
}

export function deleteDemoConsultationDocument(
  appointmentId: string,
  noteId: string
): void {
  ensureDemoQueueSeeded();
  const currentDocs = demoDocumentsMap.get(appointmentId) ?? [];
  demoDocumentsMap.set(
    appointmentId,
    currentDocs.filter((d) => d.id !== noteId)
  );
}

export function getDemoOperatorMeeting(
  appointmentId: string
): AppointmentMeetingAccess {
  ensureDemoQueueSeeded();
  const detail = demoConsultationsMap.get(appointmentId);
  if (!detail) {
    throw new ApiClientError({
      status: 404,
      code: "NOT_FOUND",
      message: "Appointment not found.",
    });
  }

  if (detail.consultationMode !== "Online") {
    return {
      available: false,
      status: "unavailable",
      meetingUrl: null,
      message: "Video meeting room is only available for Online consultations.",
    };
  }

  if (detail.appointmentStatus === "Cancelled") {
    return {
      available: false,
      status: "unavailable",
      meetingUrl: null,
      message: "Cancelled consultations do not have an active room.",
    };
  }

  if (detail.appointmentStatus === "Completed") {
    return {
      available: false,
      status: "completed",
      meetingUrl: null,
      message: "This online consultation has already finished.",
    };
  }

  return {
    available: true,
    status:
      detail.consultationProgress === "In-Progress"
        ? "in_progress"
        : "available",
    meetingUrl: `https://meet.caresync.example/session/${encodeURIComponent(detail.appointmentReference)}`,
    providerName: "CareSync Telehealth (Preview)",
    availableFrom: detail.startAt,
    message: "Development preview telehealth room ready.",
  };
}
