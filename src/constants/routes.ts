import type { UserRole } from "@/types";

export const PUBLIC_ROUTES = {
  HOME: "/",
  DOCTORS: "/doctors",
  CLINICS: "/clinics",
  HOW_IT_WORKS: "/how-it-works",
  ABOUT: "/about",
  CONTACT: "/contact",
  AI_ASSISTANT: "/ai-assistant",
} as const;

export const AUTH_ROUTES = {
  LOGIN: "/login",
  REGISTER: "/register",
} as const;

export const PRIVATE_ROUTES = {
  DASHBOARD: "/dashboard",
  PROFILE: "/dashboard/profile",
  PATIENT: "/dashboard/patient",
  OPERATOR: "/dashboard/operator",
  ADMIN: "/dashboard/admin",
} as const;

export const PATIENT_ROUTES = {
  ROOT: "/dashboard/patient",
  APPOINTMENTS: "/dashboard/patient/appointments",
  PAYMENTS: "/dashboard/patient/payments",
  SAVED: "/dashboard/patient/saved",
} as const;

export const OPERATOR_ROUTES = {
  ROOT: "/dashboard/operator",
  PROFILE: "/dashboard/operator/profile",
  SLOTS: "/dashboard/operator/slots",
  QUEUE: "/dashboard/operator/queue",
  ANALYTICS: "/dashboard/operator/analytics",
} as const;

export const ADMIN_ROUTES = {
  ROOT: "/dashboard/admin",
  USERS: "/dashboard/admin/users",
  DOCTORS: "/dashboard/admin/doctors",
  DEPARTMENTS: "/dashboard/admin/departments",
  BOOKINGS: "/dashboard/admin/bookings",
  TRANSACTIONS: "/dashboard/admin/transactions",
  TICKETS: "/dashboard/admin/tickets",
} as const;

export const PAYMENT_ROUTES = {
  SUCCESS: "/success",
  FAIL: "/fail",
  CANCEL: "/cancel",
} as const;

export const ACCESS_ROUTES = {
  UNAUTHORIZED: "/unauthorized",
} as const;

export const ROUTE_HELPERS = {
  doctorDetails: (id: string) =>
    `${PUBLIC_ROUTES.DOCTORS}/${encodeURIComponent(id)}`,
  bookDoctor: (id: string) => `/book/${encodeURIComponent(id)}`,
  bookDoctorSlot: (doctorId: string, slotId: string) =>
    `/book/${encodeURIComponent(doctorId)}?slotId=${encodeURIComponent(slotId)}`,
  bookingConfirmation: (appointmentId: string) =>
    `/booking/${encodeURIComponent(appointmentId)}`,
  patientAppointmentDetails: (appointmentId: string) =>
    `${PATIENT_ROUTES.APPOINTMENTS}/${encodeURIComponent(appointmentId)}`,
  patientPaymentDetails: (paymentId: string) =>
    `${PATIENT_ROUTES.PAYMENTS}/${encodeURIComponent(paymentId)}`,
  patientPaymentInvoice: (paymentId: string) =>
    `${PATIENT_ROUTES.PAYMENTS}/${encodeURIComponent(paymentId)}/invoice`,
  operatorQueueDate: (date?: string | null) =>
    date?.trim()
      ? `${OPERATOR_ROUTES.QUEUE}?date=${encodeURIComponent(date.trim())}`
      : OPERATOR_ROUTES.QUEUE,
  operatorConsultation: (appointmentId: string) =>
    `${OPERATOR_ROUTES.QUEUE}/${encodeURIComponent(appointmentId)}`,
  operatorPrescription: (appointmentId: string) =>
    `${OPERATOR_ROUTES.QUEUE}/${encodeURIComponent(appointmentId)}/prescription`,
  adminDoctorDetails: (doctorId: string) =>
    `${ADMIN_ROUTES.DOCTORS}/${encodeURIComponent(doctorId)}`,
  adminBookingDetails: (bookingId: string) =>
    `${ADMIN_ROUTES.BOOKINGS}/${encodeURIComponent(bookingId)}`,
  adminTransactionDetails: (transactionId: string) =>
    `${ADMIN_ROUTES.TRANSACTIONS}/${encodeURIComponent(transactionId)}`,
  adminTicketDetails: (ticketId: string) =>
    `${ADMIN_ROUTES.TICKETS}/${encodeURIComponent(ticketId)}`,
  checkoutAppointment: (appointmentId: string) =>
    `/checkout/${encodeURIComponent(appointmentId)}`,
  paymentResult: (
    kind: "success" | "fail" | "cancel",
    ref?: string | null
  ) => {
    const base =
      kind === "success"
        ? PAYMENT_ROUTES.SUCCESS
        : kind === "fail"
          ? PAYMENT_ROUTES.FAIL
          : PAYMENT_ROUTES.CANCEL;
    return ref?.trim() ? `${base}?ref=${encodeURIComponent(ref.trim())}` : base;
  },
  clinicDetails: (id: string) =>
    `${PUBLIC_ROUTES.CLINICS}/${encodeURIComponent(id)}`,
  contactWithSubject: (subject: string) =>
    `${PUBLIC_ROUTES.CONTACT}?subject=${encodeURIComponent(subject)}`,
  doctorsByDepartment: (department: string) =>
    `${PUBLIC_ROUTES.DOCTORS}?department=${encodeURIComponent(department)}`,
  doctorsByClinic: (clinicId: string) =>
    `${PUBLIC_ROUTES.DOCTORS}?clinicId=${encodeURIComponent(clinicId)}`,
  doctorsByCondition: (condition: string) =>
    `${PUBLIC_ROUTES.DOCTORS}?condition=${encodeURIComponent(condition)}`,
  doctorsSearch: (params: {
    search?: string;
    location?: string;
    department?: string;
    clinicId?: string;
  }) => {
    const query = new URLSearchParams();
    const search = params.search?.trim();
    const location = params.location?.trim();
    const department = params.department?.trim();
    const clinicId = params.clinicId?.trim();

    if (search) {
      query.set("search", search);
    }
    if (department) {
      query.set("department", department);
    }
    if (location) {
      query.set("location", location);
    }
    if (clinicId) {
      query.set("clinicId", clinicId);
    }

    const qs = query.toString();
    return qs ? `${PUBLIC_ROUTES.DOCTORS}?${qs}` : PUBLIC_ROUTES.DOCTORS;
  },
  dashboardByRole: (role: UserRole): string => {
    switch (role) {
      case "admin":
        return PRIVATE_ROUTES.ADMIN;
      case "operator":
        return PRIVATE_ROUTES.OPERATOR;
      case "patient":
      default:
        return PRIVATE_ROUTES.PATIENT;
    }
  },
} as const;

export const ROUTES = {
  PUBLIC: PUBLIC_ROUTES,
  AUTH: AUTH_ROUTES,
  ACCESS: ACCESS_ROUTES,
  PRIVATE: PRIVATE_ROUTES,
  PATIENT: PATIENT_ROUTES,
  OPERATOR: OPERATOR_ROUTES,
  ADMIN: ADMIN_ROUTES,
  PAYMENT: PAYMENT_ROUTES,
  HELPERS: ROUTE_HELPERS,
} as const;
