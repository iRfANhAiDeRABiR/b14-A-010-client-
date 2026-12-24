import type {
  AppointmentSlot,
  DoctorAvailabilityResponse,
  DoctorMonthlyAvailabilitySummary,
} from "@/features/appointments/types/availability.types";
import {
  addDaysToDateString,
  getDhakaTodayDateString,
  getDaysInMonth,
  formatDatePartsToString,
  parseDateStringParts,
} from "@/features/appointments/utils/availability.utils";
import { getDemoClinicById } from "@/features/clinics/fixtures/demo-clinics";
import { DEMO_CATALOG_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";
import type {
  DoctorDetail,
  DoctorRatingDistributionItem,
  DoctorReviewItem,
  DoctorReviewSortOption,
  DoctorReviewsResponse,
  PublicDoctor,
} from "@/features/doctors/types/doctor.types";
import type { ConsultationMode } from "@/types";

/**
 * Isolated development-only preview helpers for individual doctor profiles,
 * dynamic Asia/Dhaka consultation slots, public patient reviews, and related doctors.
 * Strictly invoked ONLY when isDevelopmentDemoModeEnabled() is true or in unit tests.
 */

const SAMPLE_REVIEW_COMMENTS = [
  "Listened carefully to my symptoms and explained every step of the evaluation clearly without rushing the visit.",
  "Punctual consultation, thorough review of my previous reports, and very clear guidance on next steps.",
  "Comfortable communication style and practical follow-up plan. Booking and joining the visit was smooth.",
  "Took time to answer all family questions patiently and explained test recommendations in plain language.",
  "Calm, respectful specialist who made sure I understood my prescription schedule and warning signs.",
  "Well-organized clinic experience with minimal waiting time and a very attentive consultation.",
  "Helpful online video consultation with clear follow-up instructions shared right after the session.",
] as const;

const SAMPLE_PATIENT_NAMES = [
  "Nadia Karim",
  "Mahbubur Rahman",
  "Taslima Akter",
  "Sajidul Islam",
  "Farzana Haque",
  "Rezaul Alam",
  "Sharmeen Sultana",
] as const;

function stableHash(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) % 100000;
  }
  return Math.abs(hash);
}

export function getDemoDoctorDetail(doctorId: string): DoctorDetail | null {
  const base = DEMO_CATALOG_DOCTORS.find((doc) => doc.id === doctorId);
  if (!base) {
    return null;
  }

  const matchedClinic = getDemoClinicById(base.clinic.id);
  const hash = stableHash(base.id);
  const startYear = Math.max(2002, 2026 - base.experience);

  const biography =
    base.id === "preview-doc-dermatology-15"
      ? null // Exercise missing biography graceful state
      : `${base.fullName} is a ${base.professionalTitle ?? `${base.department.name} Specialist`} practicing at ${base.clinic.name} in ${base.clinic.city}. With ${base.experience} years of clinical experience in ${base.department.name.toLowerCase()}, they focus on clear patient communication, evidence-based evaluation, and structured follow-up plans tailored to each individual's medical history.\n\nPatients consult ${base.fullName} for routine specialist checkups, chronic condition management, and diagnostic report reviews through both scheduled clinic visits and secure digital follow-ups where supported.`;

  const education = base.qualifications.map((degree, index) => ({
    degree,
    specialization:
      index === 0 ? "Medicine & Surgery" : base.department.name,
    institution:
      index === 0
        ? "Dhaka Medical College"
        : index === 1
          ? "Bangabandhu Sheikh Mujib Medical University (BSMMU)"
          : "Bangladesh College of Physicians and Surgeons (BCPS)",
    year: Math.max(1998, startYear - (base.qualifications.length - 1 - index) * 2),
  }));

  const experienceHistory = [
    {
      position: base.professionalTitle ?? `Consultant, ${base.department.name}`,
      institution: base.clinic.name,
      department: base.department.name,
      startYear: Math.min(2025, startYear + Math.floor(base.experience / 2)),
      endYear: null,
      summary: `Outpatient consultations, diagnostic evaluation, and longitudinal follow-up care in ${base.department.name}.`,
    },
    {
      position: `Registrar, Department of ${base.department.name}`,
      institution: `${base.clinic.city} Teaching & Specialty Hospital`,
      department: base.department.name,
      startYear,
      endYear: Math.min(2025, startYear + Math.floor(base.experience / 2)),
      summary: "Clinical ward coordination, outpatient assessment, and multidisciplinary case reviews.",
    },
  ];

  return {
    ...base,
    registrationNumber: base.isVerified ? `BMDC-A-${41000 + (hash % 49000)}` : null,
    biography,
    clinicalInterests: base.conditions ?? [],
    medicalConditions: base.conditions ?? [],
    education,
    experienceHistory,
    languages: ["English", "Bengali"],
    clinic: matchedClinic
      ? {
          id: matchedClinic.id,
          name: matchedClinic.name,
          city: matchedClinic.city,
          address: matchedClinic.address,
          image: matchedClinic.image,
          category: matchedClinic.category,
          phone: matchedClinic.phone,
          coordinates: matchedClinic.coordinates,
          consultationModes: matchedClinic.consultationModes,
        }
      : {
          ...base.clinic,
          address: `${base.clinic.name}, ${base.clinic.city}`,
          image: "/images/about/clinic-1.jpg",
          consultationModes: base.consultationModes,
        },
  };
}

export function getDemoRelatedDoctors(
  doctorId: string,
  limit = 4
): PublicDoctor[] {
  const current = DEMO_CATALOG_DOCTORS.find((doc) => doc.id === doctorId);
  if (!current) {
    return [];
  }

  return DEMO_CATALOG_DOCTORS.filter(
    (doc) =>
      doc.id !== doctorId &&
      doc.department.slug === current.department.slug
  )
    .sort((a, b) => {
      const sameCityA = a.clinic.city === current.clinic.city ? 1 : 0;
      const sameCityB = b.clinic.city === current.clinic.city ? 1 : 0;
      if (sameCityA !== sameCityB) {
        return sameCityB - sameCityA;
      }
      return (b.averageRating ?? 0) - (a.averageRating ?? 0);
    })
    .slice(0, limit);
}

export function getDemoDoctorReviews(
  doctorId: string,
  page = 1,
  limit = 5,
  sort: DoctorReviewSortOption = "recent"
): DoctorReviewsResponse {
  const doctor = DEMO_CATALOG_DOCTORS.find((doc) => doc.id === doctorId);

  if (!doctor || doctor.totalReviews <= 0 || doctor.averageRating === null) {
    return {
      success: true,
      message: "Reviews retrieved successfully",
      data: [],
      meta: {
        page: 1,
        limit,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
      },
      summary: {
        averageRating: null,
        totalReviews: 0,
        distribution: [
          { stars: 5, count: 0, percentage: 0 },
          { stars: 4, count: 0, percentage: 0 },
          { stars: 3, count: 0, percentage: 0 },
          { stars: 2, count: 0, percentage: 0 },
          { stars: 1, count: 0, percentage: 0 },
        ],
      },
    };
  }

  const hash = stableHash(doctorId);
  const sampleCount = Math.min(Math.max(doctor.totalReviews, 6), 12);
  const allReviews: DoctorReviewItem[] = Array.from(
    { length: sampleCount },
    (_, index) => {
      const ratingPool =
        doctor.averageRating && doctor.averageRating >= 4.7
          ? [5, 5, 5, 5, 4, 5, 4]
          : [5, 4, 5, 4, 3, 5, 4];
      const rating = ratingPool[(index + hash) % ratingPool.length];
      const daysAgo = 3 + index * 9 + (hash % 5);
      const createdDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

      return {
        id: `preview-review-${doctorId}-${index + 1}`,
        patientName:
          SAMPLE_PATIENT_NAMES[(index + hash) % SAMPLE_PATIENT_NAMES.length],
        patientAvatar: null,
        rating,
        comment:
          SAMPLE_REVIEW_COMMENTS[(index + hash) % SAMPLE_REVIEW_COMMENTS.length],
        createdAt: createdDate.toISOString(),
        isVerifiedConsultation: index % 4 !== 3,
      };
    }
  );

  const sorted = [...allReviews].sort((a, b) => {
    if (sort === "highest") {
      return b.rating - a.rating || b.createdAt.localeCompare(a.createdAt);
    }
    if (sort === "lowest") {
      return a.rating - b.rating || b.createdAt.localeCompare(a.createdAt);
    }
    return b.createdAt.localeCompare(a.createdAt);
  });

  // Aggregate distribution derived across doctor's totalReviews (not single page)
  const total = doctor.totalReviews;
  const fiveCount = Math.round(total * (doctor.averageRating >= 4.7 ? 0.78 : 0.62));
  const fourCount = Math.round(total * 0.16);
  const threeCount = Math.round(total * 0.04);
  const twoCount = Math.max(0, Math.round(total * 0.01));
  const oneCount = Math.max(0, total - fiveCount - fourCount - threeCount - twoCount);

  const distribution: DoctorRatingDistributionItem[] = [
    { stars: 5, count: fiveCount, percentage: Math.round((fiveCount / total) * 100) },
    { stars: 4, count: fourCount, percentage: Math.round((fourCount / total) * 100) },
    { stars: 3, count: threeCount, percentage: Math.round((threeCount / total) * 100) },
    { stars: 2, count: twoCount, percentage: Math.round((twoCount / total) * 100) },
    { stars: 1, count: oneCount, percentage: Math.round((oneCount / total) * 100) },
  ];

  const totalPages = Math.ceil(sorted.length / limit);
  const skip = (page - 1) * limit;

  return {
    success: true,
    message: "Reviews retrieved successfully",
    data: sorted.slice(skip, skip + limit),
    meta: {
      page,
      limit,
      total: sorted.length,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
    summary: {
      averageRating: doctor.averageRating,
      totalReviews: doctor.totalReviews,
      distribution,
    },
  };
}

/**
 * Generates dynamic consultation slots relative to today in Asia/Dhaka (+06:00).
 * Ensures dates never expire and exercises morning, afternoon, evening, and zero-slot days.
 */
export function getDemoDoctorAvailability(
  doctorId: string,
  dateStr: string,
  mode?: ConsultationMode
): DoctorAvailabilityResponse {
  const doctor = DEMO_CATALOG_DOCTORS.find((doc) => doc.id === doctorId);
  const todayDhaka = getDhakaTodayDateString();

  if (!doctor) {
    return {
      success: true,
      data: [],
      meta: { date: dateStr, timezone: "Asia/Dhaka", nextAvailableDate: null },
    };
  }

  // Past dates never have bookable slots
  if (dateStr < todayDhaka) {
    return {
      success: true,
      data: [],
      meta: {
        date: dateStr,
        timezone: "Asia/Dhaka",
        nextAvailableDate: addDaysToDateString(todayDhaka, 1),
      },
    };
  }

  const effectiveMode: ConsultationMode =
    mode && doctor.consultationModes.includes(mode)
      ? mode
      : (doctor.consultationModes[0] ?? "In-Person");

  if (mode && !doctor.consultationModes.includes(mode)) {
    return {
      success: true,
      data: [],
      meta: { date: dateStr, timezone: "Asia/Dhaka", nextAvailableDate: null },
    };
  }

  // Simulate realistic off-days (Fridays in Bangladesh) or doctor with no slots today
  const { year, month, day } = parseDateStringParts(dateStr);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const isFriday = weekday === 5;
  const isNoSlotsTodayFixture =
    doctor.hasAvailableSlots === false && dateStr === todayDhaka;

  if (isFriday || isNoSlotsTodayFixture) {
    const nextCandidate = addDaysToDateString(dateStr, isFriday ? 1 : 2);
    return {
      success: true,
      data: [],
      meta: {
        date: dateStr,
        timezone: "Asia/Dhaka",
        nextAvailableDate: nextCandidate,
      },
    };
  }

  const baseFee = doctor.consultationFee ?? 1000;
  const slotFee =
    effectiveMode === "Online" && doctor.feeVariesBySlot
      ? Math.max(400, baseFee - 200)
      : baseFee;

  // Define realistic Morning, Afternoon, and Evening 30-minute consultation slots in Asia/Dhaka (+06:00)
  const slotHours: readonly { start: string; end: string; booked?: boolean }[] =
    effectiveMode === "Online"
      ? [
          { start: "09:30", end: "10:00" },
          { start: "10:30", end: "11:00" },
          { start: "11:30", end: "12:00", booked: true },
          { start: "14:30", end: "15:00" },
          { start: "15:30", end: "16:00" },
          { start: "18:30", end: "19:00" },
          { start: "19:30", end: "20:00" },
          { start: "20:30", end: "21:00" },
        ]
      : [
          { start: "09:00", end: "09:30" },
          { start: "09:30", end: "10:00" },
          { start: "10:30", end: "11:00", booked: true },
          { start: "11:00", end: "11:30" },
          { start: "14:00", end: "14:30" },
          { start: "15:00", end: "15:30" },
          { start: "17:30", end: "18:00" },
          { start: "18:30", end: "19:00" },
        ];

  const slots: AppointmentSlot[] = slotHours.map((item, idx) => ({
    id: `preview-slot-${doctor.id}-${dateStr}-${effectiveMode.toLowerCase()}-${idx + 1}`,
    doctorId: doctor.id,
    clinicId: doctor.clinic.id,
    clinicName: doctor.clinic.name,
    clinicAddress: `${doctor.clinic.name}, ${doctor.clinic.city}`,
    startAt: `${dateStr}T${item.start}:00+06:00`,
    endAt: `${dateStr}T${item.end}:00+06:00`,
    consultationMode: effectiveMode,
    consultationFee: slotFee,
    status: item.booked ? "booked" : "available",
  }));

  return {
    success: true,
    message: "Availability retrieved successfully",
    data: slots,
    meta: {
      date: dateStr,
      timezone: "Asia/Dhaka",
      nextAvailableDate: dateStr,
    },
  };
}

export function getDemoMonthlyAvailability(
  doctorId: string,
  monthStr: string,
  mode?: ConsultationMode
): DoctorMonthlyAvailabilitySummary {
  const doctor = DEMO_CATALOG_DOCTORS.find((doc) => doc.id === doctorId);
  const todayDhaka = getDhakaTodayDateString();
  const availableDates: string[] = [];
  const unavailableDates: string[] = [];

  if (!doctor || (mode && !doctor.consultationModes.includes(mode))) {
    return { month: monthStr, availableDates: [], unavailableDates: [] };
  }

  const [yearStr, mStr] = monthStr.split("-");
  const year = Number(yearStr);
  const month = Number(mStr);
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return { month: monthStr, availableDates: [], unavailableDates: [] };
  }

  const daysInMonth = getDaysInMonth(year, month);
  for (let d = 1; d <= daysInMonth; d += 1) {
    const dateKey = formatDatePartsToString(year, month, d);
    if (dateKey < todayDhaka) {
      continue;
    }

    const weekday = new Date(Date.UTC(year, month - 1, d)).getUTCDay();
    const isFriday = weekday === 5;
    const isNoSlotsToday =
      doctor.hasAvailableSlots === false && dateKey === todayDhaka;

    if (isFriday || isNoSlotsToday) {
      unavailableDates.push(dateKey);
    } else {
      availableDates.push(dateKey);
    }
  }

  return {
    month: monthStr,
    availableDates,
    unavailableDates,
  };
}

/**
 * Resolves a development-only preview slot ID back into its authoritative
 * AppointmentSlot object, verifying doctor ownership and date.
 */
export function getDemoDoctorSlotById(
  doctorId: string,
  slotId: string
): AppointmentSlot | null {
  const prefix = `preview-slot-${doctorId}-`;
  if (!slotId.startsWith(prefix)) {
    return null;
  }

  const remainder = slotId.slice(prefix.length);
  const dateMatch = /^(\d{4}-\d{2}-\d{2})-(online|in-person)-\d+$/.exec(
    remainder
  );
  if (!dateMatch) {
    return null;
  }

  const dateStr = dateMatch[1];
  const mode: ConsultationMode =
    dateMatch[2] === "online" ? "Online" : "In-Person";
  const availability = getDemoDoctorAvailability(doctorId, dateStr, mode);
  return availability.data.find((slot) => slot.id === slotId) ?? null;
}
