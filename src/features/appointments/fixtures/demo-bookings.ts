import { DEV_PREVIEW_RESERVATION_TTL_MS } from "@/constants/appointment";
import type {
  AppointmentRecord,
  CreateAppointmentPayload,
} from "@/features/appointments/types/appointment.types";
import { getDemoDoctorDetail, getDemoDoctorSlotById } from "@/features/doctors/fixtures/demo-doctor-details";
import { ApiClientError } from "@/lib/api";

/**
 * Isolated development-only in-memory booking store.
 * NEVER active in production (guarded by isDevelopmentDemoModeEnabled()).
 * NEVER writes private patient symptoms or bookings to localStorage.
 */

const devAppointments = new Map<string, AppointmentRecord>();
const devIdempotencyIndex = new Map<string, string>();
const devReservedSlots = new Set<string>();

function extractDoctorIdFromDemoSlot(slotId: string): string | null {
  const match = /^preview-slot-(.+)-(\d{4}-\d{2}-\d{2})-(online|in-person)-\d+$/.exec(
    slotId
  );
  return match?.[1] ?? null;
}

export function createDemoReservation(
  payload: CreateAppointmentPayload,
  idempotencyKey: string
): AppointmentRecord {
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
  const existing = devAppointments.get(appointmentId);
  if (!existing) {
    throw new ApiClientError({
      status: 404,
      code: "NOT_FOUND",
      message: "Appointment reservation could not be found.",
    });
  }

  if (existing.paymentStatus === "Paid" || existing.appointmentStatus === "Confirmed") {
    throw new ApiClientError({
      status: 409,
      code: "ALREADY_CONFIRMED",
      message: "Confirmed paid appointments cannot be cancelled from pending checkout.",
    });
  }

  const cancelled: AppointmentRecord = {
    ...existing,
    appointmentStatus: "Cancelled",
    cancelledAt: new Date().toISOString(),
    serverTime: new Date().toISOString(),
  };

  devAppointments.set(appointmentId, cancelled);
  devReservedSlots.delete(existing.slotId);
  return cancelled;
}
