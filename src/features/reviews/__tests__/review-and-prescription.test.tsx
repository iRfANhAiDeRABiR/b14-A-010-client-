import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import { AppointmentDetails } from "@/features/appointments/components/appointment-details";
import { useAppointmentDetails } from "@/features/appointments/hooks/use-appointment-details";
import { appointmentService } from "@/features/appointments/services/appointment.service";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { DEMO_CATALOG_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";
import { ConsultationNotes } from "@/features/prescriptions/components/consultation-notes";
import { PrescriptionCard } from "@/features/prescriptions/components/prescription-card";
import { prescriptionService } from "@/features/prescriptions/services/prescription.service";
import { ReviewFormPanel } from "@/features/reviews/components/review-dialog";
import { reviewFormSchema } from "@/features/reviews/schemas/review.schema";
import { reviewService } from "@/features/reviews/services/review.service";
import { ApiClientError } from "@/lib/api";

const mockAuthState = vi.hoisted<{ current: Partial<AuthenticationState> }>(
  () => ({
    current: {
      user: null,
      isAuthenticated: false,
      isLoading: false,
      role: null,
    },
  })
);

vi.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: () => mockAuthState.current,
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} />
  ),
}));

vi.mock("sonner", () => ({
  toast: {
    info: vi.fn(),
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/features/appointments/services/appointment.service", () => ({
  appointmentService: {
    getAppointmentById: vi.fn(),
    cancelAppointment: vi.fn(),
    getAppointmentMeeting: vi.fn(),
  },
}));

vi.mock("@/features/prescriptions/services/prescription.service", async (importOriginal) => {
  const original =
    await importOriginal<
      typeof import("@/features/prescriptions/services/prescription.service")
    >();
  return {
    ...original,
    prescriptionService: {
      getPrescription: vi.fn(),
      downloadPrescriptionPdf: vi.fn(),
      getConsultationNotes: vi.fn(),
      downloadConsultationNote: vi.fn(),
    },
  };
});

vi.mock("@/features/reviews/services/review.service", () => ({
  reviewService: {
    submitAppointmentReview: vi.fn(),
  },
}));

function makePatient(): AuthUser {
  return {
    id: "patient-1",
    name: "Nusrat Jahan",
    email: "nusrat@caresync.health",
    role: "patient",
    profileImage: null,
    accountStatus: "active",
  };
}

function makeCompletedAppointment(
  overrides: Partial<AppointmentRecord> = {}
): AppointmentRecord {
  const doctor = DEMO_CATALOG_DOCTORS[0];
  return {
    id: "apt-completed-1",
    appointmentReference: "CS-APT-8801",
    slotId: "slot-8801",
    doctor: {
      id: doctor.id,
      name: doctor.fullName,
      departmentName: doctor.department.name,
      profileImage: doctor.profileImage,
      qualifications: doctor.qualifications,
      registrationNumber: "BMDC-99881",
      isVerified: true,
      clinicId: doctor.clinic.id,
      clinicName: doctor.clinic.name,
      clinicCity: doctor.clinic.city,
      clinicAddress: "145 Dhanmondi Road 2, Dhaka",
      clinicCoordinates: { lat: 23.7465, lng: 90.376 },
    },
    appointmentStatus: "Completed",
    paymentStatus: "Paid",
    consultationProgress: "Completed",
    consultationMode: "In-Person",
    consultationFee: 1500,
    currency: "BDT",
    startAt: "2026-12-20T10:00:00+06:00",
    endAt: "2026-12-20T10:30:00+06:00",
    createdAt: "2026-12-18T08:00:00Z",
    paidAt: "2026-12-18T08:05:00Z",
    confirmedAt: "2026-12-18T08:05:00Z",
    completedAt: "2026-12-20T04:30:00Z",
    prescriptionIssuedAt: "2026-12-20T04:40:00Z",
    hasPrescription: true,
    hasConsultationNotes: true,
    hasReview: false,
    canReview: true,
    ...overrides,
  };
}

function renderWithQueryClient(
  ui: React.ReactNode,
  client?: QueryClient
) {
  const queryClient =
    client ??
    new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>{ui}</TooltipProvider>
      </QueryClientProvider>
    ),
  };
}

describe("Review Schema, Star Rating & Review Submission", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.current = {
      user: makePatient(),
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };
  });

  it("validates rating boundaries (1..5) and comment max length", () => {
    expect(reviewFormSchema.safeParse({ rating: 0 }).success).toBe(false);
    expect(reviewFormSchema.safeParse({ rating: 6 }).success).toBe(false);
    expect(
      reviewFormSchema.safeParse({
        rating: 5,
        comment: "a".repeat(1001),
      }).success
    ).toBe(false);
    expect(
      reviewFormSchema.safeParse({
        rating: 5,
        comment: "Thoughtful consultation.",
      }).success
    ).toBe(true);
  });

  it("submits patient star review and handles 409 duplicate conflict cleanly", async () => {
    const user = userEvent.setup();
    const appointment = makeCompletedAppointment();

    vi.mocked(reviewService.submitAppointmentReview)
      .mockResolvedValueOnce({
        id: "rev-1",
        appointmentId: appointment.id,
        doctorId: appointment.doctor.id,
        rating: 5,
        comment: "Clear explanation and warm bedside manner.",
        createdAt: "2026-12-20T05:00:00Z",
      })
      .mockRejectedValueOnce(
        new ApiClientError({
          status: 409,
          code: "REVIEW_EXISTS",
          message: "Review already submitted",
        })
      );

    renderWithQueryClient(<ReviewFormPanel appointment={appointment} />);

    const fiveStarBtn = screen.getByRole("radio", { name: /5 stars/i });
    await user.click(fiveStarBtn);

    const textarea = screen.getByLabelText(/written feedback/i);
    await user.type(textarea, "Clear explanation and warm bedside manner.");

    const submitBtn = screen.getByRole("button", { name: /submit review/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(reviewService.submitAppointmentReview).toHaveBeenCalledWith(
        "apt-completed-1",
        {
          rating: 5,
          comment: "Clear explanation and warm bedside manner.",
        }
      );
      expect(toast.success).toHaveBeenCalledWith(
        "Thank you for sharing your feedback.",
        expect.any(Object)
      );
    });

    await user.click(submitBtn);
    await waitFor(() => {
      expect(toast.info).toHaveBeenCalledWith(
        expect.stringMatching(/already submitted a review/i),
        expect.any(Object)
      );
    });
  });
});

describe("Prescriptions, Consultation Notes & Live Status Polling", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.current = {
      user: makePatient(),
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };
  });

  it("renders digital prescription medications and triggers authenticated PDF and note downloads", async () => {
    const user = userEvent.setup();
    const appointment = makeCompletedAppointment();

    const createObjectUrlSpy = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:mock-rx");
    const revokeObjectUrlSpy = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => {});
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    vi.mocked(prescriptionService.getPrescription).mockResolvedValueOnce({
      id: "rx-8801",
      appointmentId: appointment.id,
      appointmentReference: appointment.appointmentReference,
      issuedAt: "2026-12-20T04:40:00Z",
      doctor: {
        id: appointment.doctor.id,
        name: appointment.doctor.name,
        qualifications: ["MBBS", "FCPS"],
        registrationNumber: "BMDC-99881",
        departmentName: "Cardiology",
        clinicName: appointment.doctor.clinicName,
      },
      patient: { name: "Nusrat Jahan" },
      diagnosisSummary: "Stable blood pressure management",
      medications: [
        {
          name: "Amlodipine",
          dosage: "5 mg",
          frequency: "Once daily",
          duration: "30 days",
          instructions: "After breakfast",
        },
      ],
      clinicalInstructions: "Monitor blood pressure twice weekly.",
      followUpGuidance: "Follow up in 4 weeks.",
      downloadAvailable: true,
    });

    vi.mocked(prescriptionService.downloadPrescriptionPdf).mockResolvedValueOnce({
      blob: new Blob(["%PDF-1.4"], { type: "application/pdf" }),
      filename: "CareSync-Prescription-CS-APT-8801.pdf",
    });

    vi.mocked(prescriptionService.getConsultationNotes).mockResolvedValueOnce([
      {
        id: "note-1",
        appointmentId: appointment.id,
        displayName: "Consultation-Summary.pdf",
        issuedAt: "2026-12-20T04:45:00Z",
        mimeType: "application/pdf",
        fileSize: 24576,
        doctorName: appointment.doctor.name,
        summary: "Clinical summary and lifestyle plan.",
      },
    ]);

    vi.mocked(prescriptionService.downloadConsultationNote).mockResolvedValueOnce({
      blob: new Blob(["%PDF-1.4"], { type: "application/pdf" }),
      filename: "Consultation-Summary.pdf",
    });

    renderWithQueryClient(
      <div>
        <PrescriptionCard appointment={appointment} />
        <ConsultationNotes appointment={appointment} />
      </div>
    );

    expect(await screen.findByText(/1\. amlodipine/i)).toBeInTheDocument();
    expect(screen.getByText(/consultation-summary\.pdf/i)).toBeInTheDocument();

    const rxBtn = screen.getByRole("button", { name: /download pdf/i });
    await user.click(rxBtn);

    await waitFor(() => {
      expect(prescriptionService.downloadPrescriptionPdf).toHaveBeenCalledWith(
        "apt-completed-1",
        "CareSync-Prescription-CS-APT-8801.pdf"
      );
      expect(toast.success).toHaveBeenCalledWith(
        "Prescription download started.",
        expect.any(Object)
      );
    });

    const noteBtn = screen.getByRole("button", { name: /download note/i });
    await user.click(noteBtn);

    await waitFor(() => {
      expect(prescriptionService.downloadConsultationNote).toHaveBeenCalledWith(
        "apt-completed-1",
        "note-1",
        "Consultation-Summary.pdf"
      );
      expect(toast.success).toHaveBeenCalledWith(
        "Consultation note download started.",
        expect.any(Object)
      );
    });

    createObjectUrlSpy.mockRestore();
    revokeObjectUrlSpy.mockRestore();
    anchorClickSpy.mockRestore();
  });

  it("renders clinic directions on AppointmentDetails for in-person confirmed appointments", async () => {
    const confirmedInPerson = makeCompletedAppointment({
      id: "apt-inperson-2",
      appointmentReference: "CS-APT-8802",
      appointmentStatus: "Confirmed",
      consultationProgress: "Pending",
      consultationMode: "In-Person",
      arrivalInstructions: "Arrive 15 minutes early at Reception Desk B.",
      hasPrescription: false,
      hasConsultationNotes: false,
      canReview: false,
    });

    vi.mocked(appointmentService.getAppointmentById).mockResolvedValueOnce(
      confirmedInPerson
    );

    renderWithQueryClient(<AppointmentDetails appointmentId="apt-inperson-2" />);

    expect(
      await screen.findByText(/arrive 15 minutes early at reception desk b/i)
    ).toBeInTheDocument();

    const directionsLinks = screen.getAllByRole("link", {
      name: /directions/i,
    });
    expect(directionsLinks[0]).toHaveAttribute(
      "href",
      expect.stringContaining("https://www.google.com/maps")
    );
  });

  it("emits deduplicated status-change notifications only on live updates (never on initial load)", async () => {
    function StatusProbe() {
      const { appointment, refetch } = useAppointmentDetails("apt-live-1", {
        enableLivePolling: true,
        notifyStatusChanges: true,
      });

      return (
        <div>
          <span>{appointment?.appointmentStatus ?? "loading"}</span>
          <button type="button" onClick={() => void refetch()}>
            Refresh
          </button>
        </div>
      );
    }

    const pendingState = makeCompletedAppointment({
      id: "apt-live-1",
      appointmentStatus: "Pending",
      paymentStatus: "Unpaid",
      consultationProgress: "Pending",
      hasPrescription: false,
      hasConsultationNotes: false,
    });

    const confirmedState = makeCompletedAppointment({
      id: "apt-live-1",
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      consultationProgress: "Pending",
      hasPrescription: true,
    });

    vi.mocked(appointmentService.getAppointmentById)
      .mockResolvedValueOnce(pendingState)
      .mockResolvedValueOnce(confirmedState);

    const user = userEvent.setup();
    renderWithQueryClient(<StatusProbe />);

    expect(await screen.findByText("Pending")).toBeInTheDocument();
    // Initial load must NOT trigger status-change toasts
    expect(toast.success).not.toHaveBeenCalled();

    const refreshBtn = screen.getByRole("button", { name: /refresh/i });
    await user.click(refreshBtn);

    expect(await screen.findByText("Confirmed")).toBeInTheDocument();
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        "Your appointment has been confirmed.",
        expect.any(Object)
      );
      expect(toast.success).toHaveBeenCalledWith(
        "A prescription is now available.",
        expect.any(Object)
      );
    });
  });
});
