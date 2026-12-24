import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import { BookingAccessRestricted } from "@/features/appointments/components/booking-access-restricted";
import { BookingContainer } from "@/features/appointments/components/booking-container";
import { appointmentService } from "@/features/appointments/services/appointment.service";
import { availabilityService } from "@/features/appointments/services/availability.service";
import type { AppointmentRecord } from "@/features/appointments/types/appointment.types";
import type { AppointmentSlot } from "@/features/appointments/types/availability.types";
import { addDaysToDateString, getDhakaTodayDateString } from "@/features/appointments/utils/availability.utils";
import { ProtectedRoute } from "@/features/auth/components/protected-route";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { getDemoDoctorDetail } from "@/features/doctors/fixtures/demo-doctor-details";
import { DEMO_CATALOG_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";
import { doctorService } from "@/features/doctors/services/doctor.service";
import { profileService } from "@/features/profile/services/profile.service";
import { ApiClientError } from "@/lib/api";

const mockReplace = vi.fn();
let mockPathname = "/book/preview-doc-cardiology-1";
let mockSearchParams = new URLSearchParams("slotId=slot-1");

const mockAuthState = vi.hoisted<{ current: Partial<AuthenticationState> }>(
  () => ({
    current: {
      user: null,
      status: "unauthenticated",
      isAuthenticated: false,
      isLoading: false,
      role: null,
      refetchUser: vi.fn(),
    },
  })
);

vi.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: () => mockAuthState.current,
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => mockPathname,
  useSearchParams: () => mockSearchParams,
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

vi.mock("@/features/doctors/services/doctor.service", () => ({
  doctorService: {
    getDoctorById: vi.fn(),
  },
}));

vi.mock("@/features/appointments/services/availability.service", () => ({
  availabilityService: {
    getDoctorAvailability: vi.fn(),
    getDoctorSlotById: vi.fn(),
    getMonthlyAvailabilitySummary: vi.fn(),
  },
}));

vi.mock("@/features/appointments/services/appointment.service", () => ({
  appointmentService: {
    createAppointment: vi.fn(),
    getAppointmentById: vi.fn(),
    cancelAppointment: vi.fn(),
  },
}));

vi.mock("@/features/profile/services/profile.service", () => ({
  profileService: {
    getProfile: vi.fn(),
  },
}));

const DOCTOR = getDemoDoctorDetail(DEMO_CATALOG_DOCTORS[0].id)!;
const TOMORROW = addDaysToDateString(getDhakaTodayDateString(), 1);

const SLOT_10AM: AppointmentSlot = {
  id: "slot-10am",
  doctorId: DOCTOR.id,
  clinicId: DOCTOR.clinic.id,
  clinicName: DOCTOR.clinic.name,
  clinicAddress: DOCTOR.clinic.address,
  startAt: `${TOMORROW}T10:00:00+06:00`,
  endAt: `${TOMORROW}T10:30:00+06:00`,
  consultationMode: "In-Person",
  consultationFee: 1500,
  status: "available",
};

const SLOT_11AM: AppointmentSlot = {
  id: "slot-11am",
  doctorId: DOCTOR.id,
  clinicId: DOCTOR.clinic.id,
  clinicName: DOCTOR.clinic.name,
  clinicAddress: DOCTOR.clinic.address,
  startAt: `${TOMORROW}T11:00:00+06:00`,
  endAt: `${TOMORROW}T11:30:00+06:00`,
  consultationMode: "In-Person",
  consultationFee: 1500,
  status: "available",
};

const PATIENT_USER: AuthUser = {
  id: "patient-1",
  name: "Nusrat Jahan",
  email: "nusrat@example.com",
  profileImage: null,
  role: "patient",
  accountStatus: "active",
};

function makeReservation(slot: AppointmentSlot): AppointmentRecord {
  const now = Date.now();
  return {
    id: "apt-999",
    appointmentReference: "CS-APT-999123",
    slotId: slot.id,
    doctor: {
      id: DOCTOR.id,
      name: DOCTOR.fullName,
      departmentName: DOCTOR.department.name,
      clinicName: DOCTOR.clinic.name,
      clinicCity: DOCTOR.clinic.city,
    },
    appointmentStatus: "Pending",
    paymentStatus: "Unpaid",
    consultationProgress: "Pending",
    consultationMode: slot.consultationMode,
    consultationFee: slot.consultationFee,
    currency: "BDT",
    startAt: slot.startAt,
    endAt: slot.endAt,
    reservationExpiresAt: new Date(now + 10 * 60 * 1000).toISOString(),
    serverTime: new Date(now).toISOString(),
  };
}

function renderWithClient(ui: React.ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>{ui}</TooltipProvider>
    </QueryClientProvider>
  );
}

describe("Booking authentication & patient-only access control", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname = `/book/${DOCTOR.id}`;
    mockSearchParams = new URLSearchParams("slotId=slot-10am");
  });

  it("redirects guests to /login preserving encoded /book/[doctorId]?slotId=... returnTo", async () => {
    mockAuthState.current = {
      user: null,
      status: "unauthenticated",
      isAuthenticated: false,
      isLoading: false,
      role: null,
    };

    renderWithClient(
      <ProtectedRoute
        allowedRoles={["patient"]}
        unauthorizedFallback={<BookingAccessRestricted />}
      >
        <div>Secret Booking Form</div>
      </ProtectedRoute>
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(
        `/login?returnTo=${encodeURIComponent(`/book/${DOCTOR.id}?slotId=slot-10am`)}`
      );
    });
    expect(screen.queryByText("Secret Booking Form")).not.toBeInTheDocument();
  });

  it("blocks operator and admin accounts with Patient Account Required message", () => {
    for (const role of ["operator", "admin"] as const) {
      mockAuthState.current = {
        user: {
          id: `${role}-1`,
          name: `User ${role}`,
          email: `${role}@caresync.test`,
          profileImage: null,
          role,
          accountStatus: "active",
        },
        status: "authenticated",
        isAuthenticated: true,
        isLoading: false,
        role,
      };

      const { unmount } = renderWithClient(
        <ProtectedRoute
          allowedRoles={["patient"]}
          unauthorizedFallback={<BookingAccessRestricted />}
        >
          <div>Secret Booking Form</div>
        </ProtectedRoute>
      );

      expect(
        screen.getByRole("heading", { name: /patient account required/i })
      ).toBeInTheDocument();
      expect(screen.queryByText("Secret Booking Form")).not.toBeInTheDocument();
      unmount();
    }
  });
});

describe("Multi-step booking workflow & Mandatory Challenge 02 frontend scenarios", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname = `/book/${DOCTOR.id}`;
    mockSearchParams = new URLSearchParams();
    mockAuthState.current = {
      user: PATIENT_USER,
      status: "authenticated",
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };

    vi.mocked(doctorService.getDoctorById).mockResolvedValue(DOCTOR);
    vi.mocked(profileService.getProfile).mockResolvedValue({
      id: PATIENT_USER.id,
      name: PATIENT_USER.name,
      email: PATIENT_USER.email,
      phone: "+880 1711-223344",
      bio: "",
      profileImage: null,
      role: "patient",
      accountStatus: "active",
    });
    vi.mocked(availabilityService.getMonthlyAvailabilitySummary).mockResolvedValue({
      month: TOMORROW.slice(0, 7),
      availableDates: [TOMORROW],
      unavailableDates: [],
    });
    vi.mocked(availabilityService.getDoctorAvailability).mockResolvedValue({
      success: true,
      data: [SLOT_10AM, SLOT_11AM],
      meta: { date: TOMORROW, timezone: "Asia/Dhaka", nextAvailableDate: TOMORROW },
    });
  });

  it("restores preselected slot, ignores tampered URL prices, sends ONLY trusted minimal payload with Idempotency-Key, and prevents double-click duplicates (Scenario 02 & 06)", async () => {
    const user = userEvent.setup();
    vi.mocked(availabilityService.getDoctorSlotById).mockResolvedValueOnce(
      SLOT_10AM
    );

    let resolveCreate!: (record: AppointmentRecord) => void;
    vi.mocked(appointmentService.createAppointment).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveCreate = resolve;
        })
    );

    renderWithClient(
      <BookingContainer doctorId={DOCTOR.id} initialSlotId={SLOT_10AM.id} />
    );

    // Preselected slot restores date, time & authoritative ৳1,500 fee
    await waitFor(() => {
      expect(screen.getAllByText(/৳1,500/).length).toBeGreaterThanOrEqual(1);
    });

    // Advance Step 1 -> Step 2
    await user.click(
      screen.getAllByRole("button", { name: /continue to patient details/i })[0]
    );

    expect(
      await screen.findByRole("heading", { name: /patient information/i })
    ).toBeInTheDocument();
    expect(screen.getByText(PATIENT_USER.email)).toBeInTheDocument();

    // Enter Bangla + English symptoms and optional medical history
    await user.type(
      screen.getByLabelText(/reason for consultation/i),
      "হালকা বুকে ব্যথা এবং শ্বাসকষ্ট — Mild chest discomfort during exercise."
    );
    await user.click(
      screen.getByRole("button", { name: /relevant medical history/i })
    );
    await user.type(
      screen.getByLabelText(/relevant medical history/i),
      "Family history of hypertension."
    );

    // Advance Step 2 -> Step 3 (Review)
    await user.click(
      screen.getAllByRole("button", { name: /review appointment/i })[0]
    );
    expect(
      await screen.findByRole("heading", { name: /review your appointment/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Family history of hypertension/i)).toBeInTheDocument();

    // Check mandatory confirmation checkbox & open confirmation dialog
    await user.click(
      screen.getByRole("checkbox", {
        name: /i have reviewed my appointment details/i,
      })
    );
    await user.click(
      screen.getAllByRole("button", { name: /reserve appointment/i })[0]
    );

    expect(
      await screen.findByText(/reserve this appointment\?/i)
    ).toBeInTheDocument();

    // Scenario 02: Rapid double-click on confirmation dialog Reserve button -> ONLY ONE API call!
    const dialogReserveBtn = screen.getAllByRole("button", {
      name: /^reserve appointment$/i,
    });
    const confirmBtn = dialogReserveBtn[dialogReserveBtn.length - 1];
    await user.click(confirmBtn);
    await user.click(confirmBtn);

    expect(appointmentService.createAppointment).toHaveBeenCalledTimes(1);

    // Scenario 06: Verify payload contains ONLY slotId, symptoms, medicalHistory (NO fee/doctor/patient!)
    const [sentPayload, sentOptions] = vi.mocked(
      appointmentService.createAppointment
    ).mock.calls[0];
    expect(sentPayload).toEqual({
      slotId: SLOT_10AM.id,
      symptoms:
        "হালকা বুকে ব্যথা এবং শ্বাসকষ্ট — Mild chest discomfort during exercise.",
      medicalHistory: "Family history of hypertension.",
    });
    expect("consultationFee" in sentPayload).toBe(false);
    expect("patientId" in sentPayload).toBe(false);
    expect(sentOptions.idempotencyKey).toMatch(/^apt-/);

    // Resolve booking -> navigates to /booking/apt-999
    resolveCreate(makeReservation(SLOT_10AM));
    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/booking/apt-999");
    });
  });

  it("handles HTTP 409 SLOT_ALREADY_BOOKED cleanly while preserving symptoms and refreshing slots (Scenario 01)", async () => {
    const user = userEvent.setup();
    vi.mocked(availabilityService.getDoctorSlotById).mockResolvedValueOnce(
      SLOT_10AM
    );
    vi.mocked(appointmentService.createAppointment).mockRejectedValueOnce(
      new ApiClientError({
        status: 409,
        code: "SLOT_ALREADY_BOOKED",
        message: "This appointment slot is no longer available",
      })
    );

    renderWithClient(
      <BookingContainer doctorId={DOCTOR.id} initialSlotId={SLOT_10AM.id} />
    );

    await waitFor(() => {
      expect(
        screen.getAllByRole("button", { name: /continue to patient details/i })[0]
      ).toBeEnabled();
    });

    await user.click(
      screen.getAllByRole("button", { name: /continue to patient details/i })[0]
    );
    await user.type(
      screen.getByLabelText(/reason for consultation/i),
      "Persistent headache and dizziness since yesterday morning."
    );
    await user.click(
      screen.getAllByRole("button", { name: /review appointment/i })[0]
    );
    await user.click(
      screen.getByRole("checkbox", {
        name: /i have reviewed my appointment details/i,
      })
    );
    await user.click(
      screen.getAllByRole("button", { name: /reserve appointment/i })[0]
    );

    // Mock refreshed availability after collision: 10:00 AM is now booked, 11:00 AM remains open
    vi.mocked(availabilityService.getDoctorAvailability).mockResolvedValue({
      success: true,
      data: [{ ...SLOT_10AM, status: "booked" }, SLOT_11AM],
      meta: { date: TOMORROW, timezone: "Asia/Dhaka", nextAvailableDate: TOMORROW },
    });

    const reserveButtons = screen.getAllByRole("button", {
      name: /^reserve appointment$/i,
    });
    await user.click(reserveButtons[reserveButtons.length - 1]);

    // Returned to Step 1 with clear conflict message & preserved notes hint
    expect(
      await screen.findByText(/booked by another patient/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/consultation reason and medical history have been preserved/i)
    ).toBeInTheDocument();

    // Patient selects the 11:00 AM slot -> Step 2 still has the exact typed symptoms!
    const slot11Btn = await screen.findByRole("button", {
      name: /11:00 am/i,
    });
    await user.click(slot11Btn);
    await user.click(
      screen.getAllByRole("button", { name: /continue to patient details/i })[0]
    );

    expect(
      await screen.findByLabelText(/reason for consultation/i)
    ).toHaveValue("Persistent headache and dizziness since yesterday morning.");
  });

  it("shows stale-slot notice without leaving doctor profile when preselected slot belongs to another doctor", async () => {
    vi.mocked(availabilityService.getDoctorSlotById).mockResolvedValueOnce({
      ...SLOT_10AM,
      doctorId: "completely-different-doctor",
    });

    renderWithClient(
      <BookingContainer doctorId={DOCTOR.id} initialSlotId="foreign-slot-1" />
    );

    expect(
      await screen.findByText(/this appointment time is no longer available/i)
    ).toBeInTheDocument();
    expect(screen.getAllByText(DOCTOR.fullName).length).toBeGreaterThanOrEqual(
      1
    );
  });

  it("reuses the exact same Idempotency-Key when retrying after a network timeout", async () => {
    const user = userEvent.setup();
    vi.mocked(availabilityService.getDoctorSlotById).mockResolvedValueOnce(
      SLOT_10AM
    );
    vi.mocked(appointmentService.createAppointment)
      .mockRejectedValueOnce(
        new ApiClientError({
          status: 408,
          code: "TIMEOUT",
          message: "Request timed out",
          isNetworkError: true,
        })
      )
      .mockResolvedValueOnce(makeReservation(SLOT_10AM));

    renderWithClient(
      <BookingContainer doctorId={DOCTOR.id} initialSlotId={SLOT_10AM.id} />
    );

    await waitFor(() => {
      expect(
        screen.getAllByRole("button", { name: /continue to patient details/i })[0]
      ).toBeEnabled();
    });

    await user.click(
      screen.getAllByRole("button", { name: /continue to patient details/i })[0]
    );
    await user.type(
      screen.getByLabelText(/reason for consultation/i),
      "Routine cardiac follow-up checkup."
    );
    await user.click(
      screen.getAllByRole("button", { name: /review appointment/i })[0]
    );
    await user.click(
      screen.getByRole("checkbox", {
        name: /i have reviewed my appointment details/i,
      })
    );

    // First attempt -> timeout
    await user.click(
      screen.getAllByRole("button", { name: /reserve appointment/i })[0]
    );
    let dialogBtns = screen.getAllByRole("button", {
      name: /^reserve appointment$/i,
    });
    await user.click(dialogBtns[dialogBtns.length - 1]);

    await waitFor(() => {
      expect(appointmentService.createAppointment).toHaveBeenCalledTimes(1);
    });

    // Retry same booking -> MUST send the exact same Idempotency-Key!
    await user.click(
      screen.getAllByRole("button", { name: /reserve appointment/i })[0]
    );
    dialogBtns = screen.getAllByRole("button", {
      name: /^reserve appointment$/i,
    });
    await user.click(dialogBtns[dialogBtns.length - 1]);

    await waitFor(() => {
      expect(appointmentService.createAppointment).toHaveBeenCalledTimes(2);
    });

    const key1 = vi.mocked(appointmentService.createAppointment).mock.calls[0][1]
      .idempotencyKey;
    const key2 = vi.mocked(appointmentService.createAppointment).mock.calls[1][1]
      .idempotencyKey;
    expect(key1).toBe(key2);
  });
});
