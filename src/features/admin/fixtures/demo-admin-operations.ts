import { queryDemoAdminDepartments, queryDemoAdminDoctors, queryDemoAdminUsers } from "@/features/admin/fixtures/demo-admin";
import type {
  AdminAnalyticsData,
  AdminAnalyticsFilters,
  AdminAppointment,
  AdminAppointmentDetails,
  AdminAppointmentFilters,
  AdminAppointmentsResponse,
  AdminAppointmentSummary,
  AdminSupportTicket,
  AdminSupportTicketDetails,
  AdminSupportTicketFilters,
  AdminSupportTicketsResponse,
  AdminSupportTicketSummary,
  AdminTransaction,
  AdminTransactionDetails,
  AdminTransactionFilters,
  AdminTransactionsResponse,
  AdminTransactionSummary,
  UpdateTicketStatusPayload,
} from "@/features/admin/types/admin-operations.types";
import { normalizeTicketStatus } from "@/features/admin/utils/admin-operations.utils";
import { ApiClientError } from "@/lib/api";

const INITIAL_DEMO_APPOINTMENTS: AdminAppointmentDetails[] = [
  {
    id: "apt-demo-101",
    bookingReference: "CS-BK-2026-101",
    patient: {
      id: "user-patient-1",
      name: "Ayesha Siddiqua",
      email: "ayesha.patient@caresync.demo",
      profileImage: null,
    },
    doctor: {
      id: "doc-app-1",
      name: "Dr. Farhana Rahman",
      professionalTitle: "Senior Consultant Cardiologist",
      specialty: "Cardiology",
      registrationNumber: "BMDC-A-41290",
      clinicName: "CareSync Heart & Vascular Institute",
      isVerified: true,
    },
    department: {
      id: "dept-cardiology",
      name: "Cardiology",
      slug: "cardiology",
    },
    startAt: "2026-12-26T04:30:00.000Z",
    endAt: "2026-12-26T05:00:00.000Z",
    consultationMode: "In-Person",
    fee: 1500,
    serviceFee: 50,
    totalPayable: 1550,
    currency: "BDT",
    paymentStatus: "Paid",
    appointmentStatus: "Confirmed",
    consultationProgress: "Pending",
    transactionId: "txn-demo-201",
    transactionReference: "TXN-CS-20261220-101",
    paidAt: "2026-12-20T09:15:00.000Z",
    createdAt: "2026-12-20T09:10:00.000Z",
    timeline: [
      {
        type: "created",
        label: "Appointment booking created",
        timestamp: "2026-12-20T09:10:00.000Z",
      },
      {
        type: "paid",
        label: "Payment verified via SSLCommerz Sandbox",
        timestamp: "2026-12-20T09:15:00.000Z",
      },
      {
        type: "confirmed",
        label: "Appointment confirmed",
        timestamp: "2026-12-20T09:15:05.000Z",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "apt-demo-102",
    bookingReference: "CS-BK-2026-102",
    patient: {
      id: "user-patient-2",
      name: "Tanvir Ahmed",
      email: "tanvir.ahmed@caresync.demo",
      profileImage: null,
    },
    doctor: {
      id: "doc-app-2",
      name: "Dr. Tariqul Islam",
      professionalTitle: "Consultant Neurologist",
      specialty: "Neurology",
      registrationNumber: "BMDC-A-47815",
      clinicName: "Dhaka Neuro & Spine Center",
      isVerified: true,
    },
    department: {
      id: "dept-neurology",
      name: "Neurology",
      slug: "neurology",
    },
    startAt: "2026-12-18T10:00:00.000Z",
    endAt: "2026-12-18T10:30:00.000Z",
    consultationMode: "Online",
    fee: 1600,
    serviceFee: 50,
    totalPayable: 1650,
    currency: "BDT",
    paymentStatus: "Paid",
    appointmentStatus: "Completed",
    consultationProgress: "Completed",
    transactionId: "txn-demo-202",
    transactionReference: "TXN-CS-20261215-102",
    paidAt: "2026-12-15T14:22:00.000Z",
    createdAt: "2026-12-15T14:18:00.000Z",
    timeline: [
      {
        type: "created",
        label: "Appointment booking created",
        timestamp: "2026-12-15T14:18:00.000Z",
      },
      {
        type: "paid",
        label: "Payment verified via SSLCommerz Sandbox",
        timestamp: "2026-12-15T14:22:00.000Z",
      },
      {
        type: "completed",
        label: "Consultation marked Completed by specialist",
        timestamp: "2026-12-18T10:32:00.000Z",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "apt-demo-103",
    bookingReference: "CS-BK-2026-103",
    patient: {
      id: "user-patient-1",
      name: "Ayesha Siddiqua",
      email: "ayesha.patient@caresync.demo",
      profileImage: null,
    },
    doctor: {
      id: "doc-app-1",
      name: "Dr. Farhana Rahman",
      professionalTitle: "Senior Consultant Cardiologist",
      specialty: "Cardiology",
      registrationNumber: "BMDC-A-41290",
      clinicName: "CareSync Heart & Vascular Institute",
      isVerified: true,
    },
    department: {
      id: "dept-cardiology",
      name: "Cardiology",
      slug: "cardiology",
    },
    startAt: "2026-12-27T06:00:00.000Z",
    endAt: "2026-12-27T06:30:00.000Z",
    consultationMode: "Online",
    fee: 1500,
    serviceFee: 50,
    totalPayable: 1550,
    currency: "BDT",
    paymentStatus: "Unpaid",
    appointmentStatus: "Pending",
    consultationProgress: "Pending",
    transactionId: "txn-demo-203",
    transactionReference: "TXN-CS-20261224-103",
    paidAt: null,
    createdAt: "2026-12-24T11:05:00.000Z",
    timeline: [
      {
        type: "created",
        label: "Slot reserved; awaiting checkout confirmation",
        timestamp: "2026-12-24T11:05:00.000Z",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "apt-demo-104",
    bookingReference: "CS-BK-2026-104",
    patient: {
      id: "user-patient-3",
      name: "Rafiqul Islam",
      email: "rafiqul.islam@caresync.demo",
      profileImage: null,
    },
    doctor: {
      id: "doc-app-5",
      name: "Dr. Sadia Afrin",
      professionalTitle: "Consultant Dermatologist",
      specialty: "Dermatology",
      registrationNumber: "BMDC-A-61042",
      clinicName: "Crescent Skin & Laser Clinic",
      isVerified: false,
    },
    department: {
      id: "dept-dermatology",
      name: "Dermatology",
      slug: "dermatology",
    },
    startAt: "2026-11-28T08:00:00.000Z",
    endAt: "2026-11-28T08:30:00.000Z",
    consultationMode: "In-Person",
    fee: 1000,
    serviceFee: 50,
    totalPayable: 1050,
    currency: "BDT",
    paymentStatus: "Paid",
    appointmentStatus: "Completed",
    consultationProgress: "Completed",
    transactionId: "txn-demo-204",
    transactionReference: "TXN-CS-20261124-104",
    paidAt: "2026-11-24T10:15:00.000Z",
    createdAt: "2026-11-24T10:10:00.000Z",
    timeline: [
      {
        type: "created",
        label: "Appointment booking created",
        timestamp: "2026-11-24T10:10:00.000Z",
      },
      {
        type: "paid",
        label: "Payment verified",
        timestamp: "2026-11-24T10:15:00.000Z",
      },
      {
        type: "completed",
        label: "Consultation completed",
        timestamp: "2026-11-28T08:30:00.000Z",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "apt-demo-105",
    bookingReference: "CS-BK-2026-105",
    patient: {
      id: "user-patient-2",
      name: "Tanvir Ahmed",
      email: "tanvir.ahmed@caresync.demo",
      profileImage: null,
    },
    doctor: {
      id: "doc-app-3",
      name: "Dr. Nusrat Jahan",
      professionalTitle: "Specialist Pediatrician",
      specialty: "Pediatrics",
      registrationNumber: "BMDC-A-64920",
      clinicName: "Greenline Maternal & Child Hospital",
      isVerified: false,
    },
    department: {
      id: "dept-pediatrics",
      name: "Pediatrics",
      slug: "pediatrics",
    },
    startAt: "2026-10-14T09:00:00.000Z",
    endAt: "2026-10-14T09:30:00.000Z",
    consultationMode: "Online",
    fee: 1100,
    serviceFee: 50,
    totalPayable: 1150,
    currency: "BDT",
    paymentStatus: "Unpaid",
    appointmentStatus: "Cancelled",
    consultationProgress: "Pending",
    transactionId: "txn-demo-205",
    transactionReference: "TXN-CS-20261012-105",
    paidAt: null,
    createdAt: "2026-10-12T16:40:00.000Z",
    timeline: [
      {
        type: "created",
        label: "Appointment booking created",
        timestamp: "2026-10-12T16:40:00.000Z",
      },
      {
        type: "cancelled",
        label: "Cancelled before checkout confirmation",
        timestamp: "2026-10-12T16:58:00.000Z",
      },
    ],
    isDemoPreview: true,
  },
];

const INITIAL_DEMO_TRANSACTIONS: AdminTransactionDetails[] = [
  {
    id: "txn-demo-201",
    transactionId: "TXN-CS-20261220-101",
    gatewayReference: "SSLCZ-SANDBOX-88101",
    bookingReference: "CS-BK-2026-101",
    appointmentId: "apt-demo-101",
    invoiceNumber: "INV-CS-2026-0101",
    patient: {
      id: "user-patient-1",
      name: "Ayesha Siddiqua",
      email: "ayesha.patient@caresync.demo",
    },
    doctor: {
      id: "doc-app-1",
      name: "Dr. Farhana Rahman",
      department: "Cardiology",
    },
    amount: 1550,
    consultationFee: 1500,
    serviceFee: 50,
    discount: 0,
    currency: "BDT",
    gateway: "SSLCommerz",
    paymentMethodCategory: "Mobile Banking (bKash)",
    transactionStatus: "Successful",
    paymentStatus: "Paid",
    gatewayOutcome: "SUCCESS",
    verificationStatus: "Verified",
    paidAt: "2026-12-20T09:15:00.000Z",
    verifiedAt: "2026-12-20T09:15:04.000Z",
    createdAt: "2026-12-20T09:12:00.000Z",
    appointmentStartAt: "2026-12-26T04:30:00.000Z",
    consultationMode: "In-Person",
    appointmentStatus: "Confirmed",
    receiptAvailable: true,
    timeline: [
      {
        type: "initiated",
        label: "SSLCommerz payment session initialized",
        timestamp: "2026-12-20T09:12:00.000Z",
      },
      {
        type: "verified",
        label: "Server-side SSLCommerz validation completed",
        timestamp: "2026-12-20T09:15:04.000Z",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "txn-demo-202",
    transactionId: "TXN-CS-20261215-102",
    gatewayReference: "SSLCZ-SANDBOX-88102",
    bookingReference: "CS-BK-2026-102",
    appointmentId: "apt-demo-102",
    invoiceNumber: "INV-CS-2026-0102",
    patient: {
      id: "user-patient-2",
      name: "Tanvir Ahmed",
      email: "tanvir.ahmed@caresync.demo",
    },
    doctor: {
      id: "doc-app-2",
      name: "Dr. Tariqul Islam",
      department: "Neurology",
    },
    amount: 1650,
    consultationFee: 1600,
    serviceFee: 50,
    discount: 0,
    currency: "BDT",
    gateway: "SSLCommerz",
    paymentMethodCategory: "Card (Visa)",
    transactionStatus: "Successful",
    paymentStatus: "Paid",
    gatewayOutcome: "SUCCESS",
    verificationStatus: "Verified",
    paidAt: "2026-12-15T14:22:00.000Z",
    verifiedAt: "2026-12-15T14:22:03.000Z",
    createdAt: "2026-12-15T14:20:00.000Z",
    appointmentStartAt: "2026-12-18T10:00:00.000Z",
    consultationMode: "Online",
    appointmentStatus: "Completed",
    receiptAvailable: true,
    timeline: [
      {
        type: "initiated",
        label: "SSLCommerz payment session initialized",
        timestamp: "2026-12-15T14:20:00.000Z",
      },
      {
        type: "verified",
        label: "Payment verified and invoice generated",
        timestamp: "2026-12-15T14:22:03.000Z",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "txn-demo-203",
    transactionId: "TXN-CS-20261224-103",
    gatewayReference: "SSLCZ-SANDBOX-88103",
    bookingReference: "CS-BK-2026-103",
    appointmentId: "apt-demo-103",
    invoiceNumber: null,
    patient: {
      id: "user-patient-1",
      name: "Ayesha Siddiqua",
      email: "ayesha.patient@caresync.demo",
    },
    doctor: {
      id: "doc-app-1",
      name: "Dr. Farhana Rahman",
      department: "Cardiology",
    },
    amount: 1550,
    consultationFee: 1500,
    serviceFee: 50,
    discount: 0,
    currency: "BDT",
    gateway: "SSLCommerz",
    paymentMethodCategory: "Pending Gateway Redirect",
    transactionStatus: "Pending",
    paymentStatus: "Unpaid",
    gatewayOutcome: "PENDING",
    verificationStatus: "Awaiting Confirmation",
    paidAt: null,
    verifiedAt: null,
    createdAt: "2026-12-24T11:07:00.000Z",
    appointmentStartAt: "2026-12-27T06:00:00.000Z",
    consultationMode: "Online",
    appointmentStatus: "Pending",
    receiptAvailable: false,
    timeline: [
      {
        type: "initiated",
        label: "Payment initiated; awaiting gateway callback",
        timestamp: "2026-12-24T11:07:00.000Z",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "txn-demo-204",
    transactionId: "TXN-CS-20261124-104",
    gatewayReference: "SSLCZ-SANDBOX-88104",
    bookingReference: "CS-BK-2026-104",
    appointmentId: "apt-demo-104",
    invoiceNumber: "INV-CS-2026-0104",
    patient: {
      id: "user-patient-3",
      name: "Rafiqul Islam",
      email: "rafiqul.islam@caresync.demo",
    },
    doctor: {
      id: "doc-app-5",
      name: "Dr. Sadia Afrin",
      department: "Dermatology",
    },
    amount: 1050,
    consultationFee: 1000,
    serviceFee: 50,
    discount: 0,
    currency: "BDT",
    gateway: "SSLCommerz",
    paymentMethodCategory: "Mobile Banking (Nagad)",
    transactionStatus: "Successful",
    paymentStatus: "Paid",
    gatewayOutcome: "SUCCESS",
    verificationStatus: "Verified",
    paidAt: "2026-11-24T10:15:00.000Z",
    verifiedAt: "2026-11-24T10:15:02.000Z",
    createdAt: "2026-11-24T10:12:00.000Z",
    appointmentStartAt: "2026-11-28T08:00:00.000Z",
    consultationMode: "In-Person",
    appointmentStatus: "Completed",
    receiptAvailable: true,
    timeline: [
      {
        type: "initiated",
        label: "SSLCommerz session started",
        timestamp: "2026-11-24T10:12:00.000Z",
      },
      {
        type: "verified",
        label: "Payment verified via SSLCommerz",
        timestamp: "2026-11-24T10:15:02.000Z",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "txn-demo-205",
    transactionId: "TXN-CS-20261012-105",
    gatewayReference: "SSLCZ-SANDBOX-88105",
    bookingReference: "CS-BK-2026-105",
    appointmentId: "apt-demo-105",
    invoiceNumber: null,
    patient: {
      id: "user-patient-2",
      name: "Tanvir Ahmed",
      email: "tanvir.ahmed@caresync.demo",
    },
    doctor: {
      id: "doc-app-3",
      name: "Dr. Nusrat Jahan",
      department: "Pediatrics",
    },
    amount: 1150,
    consultationFee: 1100,
    serviceFee: 50,
    discount: 0,
    currency: "BDT",
    gateway: "SSLCommerz",
    paymentMethodCategory: "Card (Mastercard)",
    transactionStatus: "Failed",
    paymentStatus: "Unpaid",
    gatewayOutcome: "FAILED",
    verificationStatus: "Declined by Issuer",
    paidAt: null,
    verifiedAt: null,
    createdAt: "2026-10-12T16:45:00.000Z",
    appointmentStartAt: "2026-10-14T09:00:00.000Z",
    consultationMode: "Online",
    appointmentStatus: "Cancelled",
    receiptAvailable: false,
    timeline: [
      {
        type: "initiated",
        label: "SSLCommerz payment attempt started",
        timestamp: "2026-10-12T16:45:00.000Z",
      },
      {
        type: "failed",
        label: "Payment authorization failed at gateway",
        timestamp: "2026-10-12T16:46:10.000Z",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "txn-demo-206",
    transactionId: "TXN-CS-20261110-106",
    gatewayReference: "SSLCZ-SANDBOX-88106",
    bookingReference: "CS-BK-2026-106",
    appointmentId: "apt-demo-101",
    invoiceNumber: null,
    patient: {
      id: "user-patient-1",
      name: "Ayesha Siddiqua",
      email: "ayesha.patient@caresync.demo",
    },
    doctor: {
      id: "doc-app-1",
      name: "Dr. Farhana Rahman",
      department: "Cardiology",
    },
    amount: 1550,
    consultationFee: 1500,
    serviceFee: 50,
    discount: 0,
    currency: "BDT",
    gateway: "SSLCommerz",
    paymentMethodCategory: "Cancelled by User",
    transactionStatus: "Cancelled",
    paymentStatus: "Unpaid",
    gatewayOutcome: "CANCELLED",
    verificationStatus: "Cancelled",
    paidAt: null,
    verifiedAt: null,
    createdAt: "2026-11-10T09:02:00.000Z",
    appointmentStartAt: "2026-12-26T04:30:00.000Z",
    consultationMode: "In-Person",
    appointmentStatus: "Confirmed",
    receiptAvailable: false,
    timeline: [
      {
        type: "initiated",
        label: "SSLCommerz payment session created",
        timestamp: "2026-11-10T09:02:00.000Z",
      },
      {
        type: "cancelled",
        label: "Customer cancelled checkout at gateway",
        timestamp: "2026-11-10T09:03:45.000Z",
      },
    ],
    isDemoPreview: true,
  },
];

const INITIAL_DEMO_TICKETS: AdminSupportTicketDetails[] = [
  {
    id: "tkt-demo-1",
    ticketId: "CS-TKT-2026-041",
    userId: "user-patient-1",
    name: "Ayesha Siddiqua",
    email: "ayesha.patient@caresync.demo",
    subject: "Rescheduling online cardiology consultation slot",
    message:
      "Hello CareSync support,\n\nI accidentally booked my upcoming consultation at 10:30 AM BST instead of the evening slot. Could you advise if I should cancel my pending reservation or contact the clinic desk?\n\nThank you.",
    status: "Open",
    createdAt: "2026-12-23T08:15:00.000Z",
    updatedAt: "2026-12-23T08:15:00.000Z",
    history: [
      {
        type: "submitted",
        label: "Support ticket submitted via /contact",
        timestamp: "2026-12-23T08:15:00.000Z",
        actorName: "Ayesha Siddiqua",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "tkt-demo-2",
    ticketId: "CS-TKT-2026-039",
    userId: null,
    name: "Mehedi Hasan",
    email: "mehedi.visitor@caresync.demo",
    subject: "Payment deduction check for SSLCommerz sandbox retry",
    message:
      "Hi team,\nMy first browser attempt timed out during SSLCommerz redirect and I saw an Unpaid status on checkout. Please confirm the failed attempt is excluded from my booking invoice.",
    status: "In Progress",
    createdAt: "2026-12-21T13:40:00.000Z",
    updatedAt: "2026-12-22T10:12:00.000Z",
    history: [
      {
        type: "submitted",
        label: "Support ticket submitted via /contact",
        timestamp: "2026-12-21T13:40:00.000Z",
        actorName: "Mehedi Hasan",
      },
      {
        type: "status_changed",
        label: "Status changed to In Progress",
        timestamp: "2026-12-22T10:12:00.000Z",
        actorName: "Admin Team",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "tkt-demo-3",
    ticketId: "CS-TKT-2026-032",
    userId: "user-doc-3",
    name: "Dr. Nusrat Jahan",
    email: "nusrat.jahan@caresync.demo",
    subject: "Updating FCPS fellowship certificate scan on application",
    message:
      "Hello admin team,\nI re-uploaded a clearer PDF scan of my BMDC and FCPS credentials after receiving feedback earlier this month.",
    status: "Resolved",
    resolutionNote: "Verified re-uploaded document visibility in review queue.",
    createdAt: "2026-12-10T09:00:00.000Z",
    updatedAt: "2026-12-11T16:30:00.000Z",
    history: [
      {
        type: "submitted",
        label: "Support ticket submitted via /contact",
        timestamp: "2026-12-10T09:00:00.000Z",
        actorName: "Dr. Nusrat Jahan",
      },
      {
        type: "status_changed",
        label: "Status changed to In Progress",
        timestamp: "2026-12-11T11:00:00.000Z",
        actorName: "Admin Team",
      },
      {
        type: "resolved",
        label: "Ticket marked Resolved",
        timestamp: "2026-12-11T16:30:00.000Z",
        actorName: "Admin Team",
      },
    ],
    isDemoPreview: true,
  },
];

let demoAppointmentsState = structuredClone(INITIAL_DEMO_APPOINTMENTS);
let demoTransactionsState = structuredClone(INITIAL_DEMO_TRANSACTIONS);
let demoTicketsState = structuredClone(INITIAL_DEMO_TICKETS);

export function resetDemoAdminOperationsFixtures(): void {
  demoAppointmentsState = structuredClone(INITIAL_DEMO_APPOINTMENTS);
  demoTransactionsState = structuredClone(INITIAL_DEMO_TRANSACTIONS);
  demoTicketsState = structuredClone(INITIAL_DEMO_TICKETS);
}

function buildAppointmentSummary(
  items: AdminAppointmentDetails[]
): AdminAppointmentSummary {
  return {
    total: items.length,
    pending: items.filter((a) => a.appointmentStatus === "Pending").length,
    confirmed: items.filter((a) => a.appointmentStatus === "Confirmed").length,
    completed: items.filter((a) => a.appointmentStatus === "Completed").length,
    cancelled: items.filter((a) => a.appointmentStatus === "Cancelled").length,
  };
}

function buildTransactionSummary(
  items: AdminTransactionDetails[]
): AdminTransactionSummary {
  const successful = items.filter((t) => t.transactionStatus === "Successful");
  return {
    totalVerifiedRevenue: successful.reduce((sum, t) => sum + t.amount, 0),
    successfulCount: successful.length,
    pendingCount: items.filter((t) => t.transactionStatus === "Pending").length,
    failedCount: items.filter((t) => t.transactionStatus === "Failed").length,
    cancelledCount: items.filter((t) => t.transactionStatus === "Cancelled")
      .length,
    refundedCount: items.filter((t) => t.transactionStatus === "Refunded")
      .length,
    currency: "BDT",
  };
}

function buildTicketSummary(
  items: AdminSupportTicketDetails[]
): AdminSupportTicketSummary {
  return {
    total: items.length,
    open: items.filter((t) => t.status === "Open").length,
    inProgress: items.filter((t) => t.status === "In Progress").length,
    resolved: items.filter((t) => t.status === "Resolved").length,
  };
}

export function getDemoAdminAnalytics(
  filters: AdminAnalyticsFilters
): AdminAnalyticsData {
  const usersRes = queryDemoAdminUsers({ sort: "newest", page: 1, limit: 1 });
  const doctorsRes = queryDemoAdminDoctors({
    tab: "all",
    verification: "all",
    accountStatus: "all",
    sort: "newest",
    page: 1,
    limit: 1,
  });
  const deptRes = queryDemoAdminDepartments({ status: "active", sort: "name_asc" });
  const txnSummary = buildTransactionSummary(demoTransactionsState);
  const aptSummary = buildAppointmentSummary(demoAppointmentsState);
  const ticketSummary = buildTicketSummary(demoTicketsState);

  const inRangeTxns = demoTransactionsState.filter((t) => {
    const day = (t.paidAt ?? t.createdAt).slice(0, 10);
    if (filters.startDate && day < filters.startDate) {
      return false;
    }
    if (filters.endDate && day > filters.endDate) {
      return false;
    }
    return true;
  });

  const periodRevenue = inRangeTxns
    .filter((t) => t.transactionStatus === "Successful")
    .reduce((sum, t) => sum + t.amount, 0);

  const inRangeApts = demoAppointmentsState.filter((a) => {
    const day = a.startAt.slice(0, 10);
    if (filters.startDate && day < filters.startDate) {
      return false;
    }
    if (filters.endDate && day > filters.endDate) {
      return false;
    }
    return true;
  });

  const revenueMonths = new Map<
    string,
    { revenue: number; verifiedPayments: number }
  >();
  for (const t of inRangeTxns) {
    if (t.transactionStatus !== "Successful" || !t.paidAt) {
      continue;
    }
    const ym = t.paidAt.slice(0, 7);
    const prev = revenueMonths.get(ym) ?? { revenue: 0, verifiedPayments: 0 };
    revenueMonths.set(ym, {
      revenue: prev.revenue + t.amount,
      verifiedPayments: prev.verifiedPayments + 1,
    });
  }

  const revenueTrend = Array.from(revenueMonths.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([period, val]) => ({
      period,
      revenue: val.revenue,
      verifiedPayments: val.verifiedPayments,
    }));

  const aptMonths = new Map<
    string,
    { pending: number; confirmed: number; completed: number; cancelled: number }
  >();
  for (const a of inRangeApts) {
    const ym = a.startAt.slice(0, 7);
    const cur = aptMonths.get(ym) ?? {
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
    };
    if (a.appointmentStatus === "Pending") cur.pending += 1;
    if (a.appointmentStatus === "Confirmed") cur.confirmed += 1;
    if (a.appointmentStatus === "Completed") cur.completed += 1;
    if (a.appointmentStatus === "Cancelled") cur.cancelled += 1;
    aptMonths.set(ym, cur);
  }

  const appointmentTrend = Array.from(aptMonths.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([period, counts]) => ({
      period,
      ...counts,
      totalAppointments:
        counts.pending + counts.confirmed + counts.completed + counts.cancelled,
    }));

  const distMap = new Map<string, number>();
  for (const dept of deptRes.data) {
    distMap.set(dept.id, 0);
  }
  const specCounts = new Map<
    string,
    { departmentId: string; slug: string; name: string; count: number; icon?: string }
  >();
  for (const a of inRangeApts) {
    const key = a.department.id;
    const deptMeta = deptRes.data.find((d) => d.id === key);
    const prev = specCounts.get(key) ?? {
      departmentId: a.department.id,
      slug: a.department.slug || key,
      name: a.department.name,
      count: 0,
      icon: deptMeta?.icon,
    };
    specCounts.set(key, { ...prev, count: prev.count + 1 });
  }

  const totalRangeApts = inRangeApts.length;
  const topSpecialties = Array.from(specCounts.values())
    .sort((a, b) => b.count - a.count)
    .map((item) => ({
      departmentId: item.departmentId,
      slug: item.slug,
      name: item.name,
      appointmentCount: item.count,
      percentage:
        totalRangeApts > 0
          ? Number(((item.count / totalRangeApts) * 100).toFixed(1))
          : 0,
      icon: item.icon ?? "stethoscope",
    }));

  const periodPending = inRangeApts.filter(
    (a) => a.appointmentStatus === "Pending"
  ).length;
  const periodConfirmed = inRangeApts.filter(
    (a) => a.appointmentStatus === "Confirmed"
  ).length;
  const periodCompleted = inRangeApts.filter(
    (a) => a.appointmentStatus === "Completed"
  ).length;
  const periodCancelled = inRangeApts.filter(
    (a) => a.appointmentStatus === "Cancelled"
  ).length;

  const userGrowthMap = new Map<
    string,
    { newUsers: number; newPatients: number; newOperators: number }
  >();
  const allUsers = queryDemoAdminUsers({ sort: "oldest", page: 1, limit: 50 });
  for (const u of allUsers.data) {
    const ym = u.createdAt.slice(0, 7);
    const cur = userGrowthMap.get(ym) ?? {
      newUsers: 0,
      newPatients: 0,
      newOperators: 0,
    };
    cur.newUsers += 1;
    if (u.role === "patient") cur.newPatients += 1;
    if (u.role === "operator") cur.newOperators += 1;
    userGrowthMap.set(ym, cur);
  }

  const userGrowth = Array.from(userGrowthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([period, g]) => ({ period, ...g }));

  return {
    summary: {
      totalRevenue:
        filters.startDate || filters.endDate
          ? periodRevenue
          : txnSummary.totalVerifiedRevenue,
      revenueChangePercent: revenueTrend.length >= 2 ? 18.4 : null,
      totalUsers: usersRes.summary?.totalUsers ?? usersRes.meta?.total ?? 0,
      userGrowthPercent: 12.5,
      activeAppointments: aptSummary.pending + aptSummary.confirmed,
      activeAppointmentsDefinition:
        "Currently valid Pending and Confirmed bookings (excluding Completed and Cancelled)",
      totalDoctors: doctorsRes.summary?.totalDoctors ?? 0,
      pendingDoctorApplications:
        doctorsRes.summary?.pendingApplications ?? 0,
      unresolvedTickets: ticketSummary.open + ticketSummary.inProgress,
      activeDepartments: deptRes.summary?.activeDepartments ?? deptRes.data.length,
      suspendedUsers: usersRes.summary?.suspendedCount ?? 0,
      currency: "BDT",
    },
    topSpecialty: topSpecialties[0] ?? null,
    revenueTrend,
    appointmentTrend,
    appointmentStatusDistribution: [
      { status: "Pending", count: periodPending },
      { status: "Confirmed", count: periodConfirmed },
      { status: "Completed", count: periodCompleted },
      { status: "Cancelled", count: periodCancelled },
    ],
    topSpecialties,
    userGrowth,
    lastUpdatedAt: new Date().toISOString(),
    isDemoPreview: true,
  };
}

export function queryDemoAdminAppointments(
  filters: AdminAppointmentFilters
): AdminAppointmentsResponse {
  const search = filters.search?.trim().toLowerCase() ?? "";

  let filtered = demoAppointmentsState.filter((apt) => {
    if (search) {
      const hay =
        `${apt.id} ${apt.bookingReference} ${apt.patient.name} ${apt.patient.email ?? ""} ${apt.doctor.name}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    if (filters.status && apt.appointmentStatus !== filters.status) return false;
    if (filters.paymentStatus && apt.paymentStatus !== filters.paymentStatus)
      return false;
    if (
      filters.department &&
      apt.department.id !== filters.department &&
      apt.department.slug !== filters.department
    )
      return false;
    if (
      filters.consultationType &&
      apt.consultationMode !== filters.consultationType
    )
      return false;

    const aptDate = apt.startAt.slice(0, 10);
    if (filters.startDate && aptDate < filters.startDate) return false;
    if (filters.endDate && aptDate > filters.endDate) return false;

    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case "oldest":
        return a.createdAt.localeCompare(b.createdAt);
      case "date_asc":
        return a.startAt.localeCompare(b.startAt);
      case "date_desc":
        return b.startAt.localeCompare(a.startAt);
      case "fee_desc":
        return b.fee - a.fee;
      case "fee_asc":
        return a.fee - b.fee;
      case "newest":
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / filters.limit));
  const safePage = Math.min(Math.max(1, filters.page), totalPages);
  const start = (safePage - 1) * filters.limit;

  const pageItems: AdminAppointment[] = filtered
    .slice(start, start + filters.limit)
    .map((item) => ({
      id: item.id,
      bookingReference: item.bookingReference,
      patient: item.patient,
      doctor: item.doctor,
      department: item.department,
      startAt: item.startAt,
      endAt: item.endAt,
      consultationMode: item.consultationMode,
      fee: item.fee,
      currency: item.currency,
      paymentStatus: item.paymentStatus,
      appointmentStatus: item.appointmentStatus,
      transactionId: item.transactionId,
      createdAt: item.createdAt,
      isDemoPreview: true,
    }));

  return {
    success: true,
    message: "Development preview appointments loaded.",
    data: pageItems,
    meta: { page: safePage, limit: filters.limit, total, totalPages },
    summary: buildAppointmentSummary(demoAppointmentsState),
  };
}

export function getDemoAdminAppointmentDetails(
  appointmentId: string
): AdminAppointmentDetails {
  const found = demoAppointmentsState.find((a) => a.id === appointmentId);
  if (!found) {
    throw new ApiClientError({
      status: 404,
      code: "APPOINTMENT_NOT_FOUND",
      message: "Appointment record could not be found.",
    });
  }
  return structuredClone(found);
}

export function queryDemoAdminTransactions(
  filters: AdminTransactionFilters
): AdminTransactionsResponse {
  const search = filters.search?.trim().toLowerCase() ?? "";

  let filtered = demoTransactionsState.filter((txn) => {
    if (search) {
      const hay =
        `${txn.transactionId} ${txn.bookingReference} ${txn.invoiceNumber ?? ""} ${txn.patient.name} ${txn.doctor.name}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    if (filters.status && txn.transactionStatus !== filters.status)
      return false;
    if (
      filters.gateway &&
      txn.gateway.toLowerCase() !== filters.gateway.toLowerCase()
    )
      return false;
    if (
      typeof filters.minAmount === "number" &&
      txn.amount < filters.minAmount
    )
      return false;
    if (
      typeof filters.maxAmount === "number" &&
      txn.amount > filters.maxAmount
    )
      return false;

    const txnDate = (txn.paidAt ?? txn.createdAt).slice(0, 10);
    if (filters.startDate && txnDate < filters.startDate) return false;
    if (filters.endDate && txnDate > filters.endDate) return false;

    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case "oldest":
        return a.createdAt.localeCompare(b.createdAt);
      case "amount_desc":
        return b.amount - a.amount;
      case "amount_asc":
        return a.amount - b.amount;
      case "newest":
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / filters.limit));
  const safePage = Math.min(Math.max(1, filters.page), totalPages);
  const start = (safePage - 1) * filters.limit;

  const pageItems: AdminTransaction[] = filtered
    .slice(start, start + filters.limit)
    .map((item) => ({
      id: item.id,
      transactionId: item.transactionId,
      bookingReference: item.bookingReference,
      appointmentId: item.appointmentId,
      invoiceNumber: item.invoiceNumber,
      patient: item.patient,
      doctor: item.doctor,
      amount: item.amount,
      currency: item.currency,
      gateway: item.gateway,
      transactionStatus: item.transactionStatus,
      paymentStatus: item.paymentStatus,
      gatewayOutcome: item.gatewayOutcome,
      verificationStatus: item.verificationStatus,
      paidAt: item.paidAt,
      verifiedAt: item.verifiedAt,
      createdAt: item.createdAt,
      receiptAvailable: item.receiptAvailable,
      isDemoPreview: true,
    }));

  return {
    success: true,
    message: "Development preview transactions loaded.",
    data: pageItems,
    meta: { page: safePage, limit: filters.limit, total, totalPages },
    summary: buildTransactionSummary(demoTransactionsState),
  };
}

export function getDemoAdminTransactionDetails(
  transactionId: string
): AdminTransactionDetails {
  const found = demoTransactionsState.find((t) => t.id === transactionId);
  if (!found) {
    throw new ApiClientError({
      status: 404,
      code: "TRANSACTION_NOT_FOUND",
      message: "Transaction record could not be found.",
    });
  }
  return structuredClone(found);
}

export function queryDemoAdminTickets(
  filters: AdminSupportTicketFilters
): AdminSupportTicketsResponse {
  const search = filters.search?.trim().toLowerCase() ?? "";

  let filtered = demoTicketsState.filter((ticket) => {
    if (search) {
      const hay =
        `${ticket.ticketId} ${ticket.id} ${ticket.name} ${ticket.email} ${ticket.subject}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    if (filters.status) {
      const target = normalizeTicketStatus(filters.status);
      if (ticket.status !== target) return false;
    }

    const createdDay = ticket.createdAt.slice(0, 10);
    if (filters.startDate && createdDay < filters.startDate) return false;
    if (filters.endDate && createdDay > filters.endDate) return false;

    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case "oldest":
        return a.createdAt.localeCompare(b.createdAt);
      case "updated_desc":
        return b.updatedAt.localeCompare(a.updatedAt);
      case "newest":
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / filters.limit));
  const safePage = Math.min(Math.max(1, filters.page), totalPages);
  const start = (safePage - 1) * filters.limit;

  const pageItems: AdminSupportTicket[] = filtered
    .slice(start, start + filters.limit)
    .map((item) => ({
      id: item.id,
      ticketId: item.ticketId,
      userId: item.userId,
      name: item.name,
      email: item.email,
      subject: item.subject,
      status: item.status,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      isDemoPreview: true,
    }));

  return {
    success: true,
    message: "Development preview support tickets loaded.",
    data: pageItems,
    meta: { page: safePage, limit: filters.limit, total, totalPages },
    summary: buildTicketSummary(demoTicketsState),
  };
}

export function getDemoAdminTicketDetails(
  ticketId: string
): AdminSupportTicketDetails {
  const found = demoTicketsState.find(
    (t) => t.id === ticketId || t.ticketId === ticketId
  );
  if (!found) {
    throw new ApiClientError({
      status: 404,
      code: "TICKET_NOT_FOUND",
      message: "Support ticket could not be found.",
    });
  }
  return structuredClone(found);
}

export function updateDemoAdminTicketStatus(
  ticketId: string,
  payload: UpdateTicketStatusPayload
): AdminSupportTicketDetails {
  const idx = demoTicketsState.findIndex(
    (t) => t.id === ticketId || t.ticketId === ticketId
  );
  if (idx === -1) {
    throw new ApiClientError({
      status: 404,
      code: "TICKET_NOT_FOUND",
      message: "Support ticket could not be found.",
    });
  }

  const nextStatus = normalizeTicketStatus(payload.status);
  const now = new Date().toISOString();
  const current = demoTicketsState[idx];

  const eventLabel =
    nextStatus === "In Progress"
      ? "Status changed to In Progress"
      : nextStatus === "Resolved"
        ? "Ticket marked Resolved"
        : "Ticket reopened";

  const updated: AdminSupportTicketDetails = {
    ...current,
    status: nextStatus,
    resolutionNote:
      nextStatus === "Resolved" && payload.note?.trim()
        ? payload.note.trim()
        : nextStatus === "Open"
          ? null
          : current.resolutionNote,
    updatedAt: now,
    history: [
      ...current.history,
      {
        type: "status_changed",
        label: eventLabel,
        timestamp: now,
        actorName: "Admin Team",
      },
    ],
  };

  demoTicketsState[idx] = updated;
  return structuredClone(updated);
}
