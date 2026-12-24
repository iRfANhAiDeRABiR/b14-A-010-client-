import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AppointmentCalendar } from "@/features/appointments/components/appointment-calendar";
import { AppointmentBookingPanel } from "@/features/appointments/components/appointment-sidebar";
import type { AppointmentSlot } from "@/features/appointments/types/availability.types";
import {
  addDaysToDateString,
  getDhakaHour,
  getDhakaTodayDateString,
  getSlotDurationMinutes,
  groupSlotsByPeriod,
  isSlotInPast,
} from "@/features/appointments/utils/availability.utils";
import type { AuthenticationState } from "@/features/auth/types/auth.types";
import { getDemoDoctorDetail } from "@/features/doctors/fixtures/demo-doctor-details";

const mockAuthState = vi.hoisted<{ current: Partial<AuthenticationState> }>(
  () => ({
    current: {
      user: null,
      isAuthenticated: false,
      role: null,
    },
  })
);

vi.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: () => mockAuthState.current,
}));

vi.mock("sonner", () => ({
  toast: {
    info: vi.fn(),
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("Asia/Dhaka availability timezone utilities & slot grouping", () => {
  it("computes Asia/Dhaka date accurately across UTC midnight boundaries", () => {
    // 2026-12-24 19:30 UTC is 2026-12-25 01:30 Asia/Dhaka (+06:00)
    const lateUtc = new Date("2026-12-24T19:30:00.000Z");
    expect(getDhakaTodayDateString(lateUtc)).toBe("2026-12-25");

    // 2026-12-24 17:59 UTC is 2026-12-24 23:59 Asia/Dhaka (+06:00)
    const beforeDhakaMidnight = new Date("2026-12-24T17:59:00.000Z");
    expect(getDhakaTodayDateString(beforeDhakaMidnight)).toBe("2026-12-24");
  });

  it("groups slots accurately into Morning (<12), Afternoon (12-16:59), and Evening (>=17) in Asia/Dhaka while excluding past slots", () => {
    const referenceNow = new Date("2026-12-28T08:00:00+06:00");
    const slots: AppointmentSlot[] = [
      {
        id: "slot-past",
        doctorId: "doc-1",
        startAt: "2026-12-28T07:30:00+06:00",
        endAt: "2026-12-28T08:00:00+06:00",
        consultationMode: "Online",
        consultationFee: 1200,
        status: "available",
      },
      {
        id: "slot-morning",
        doctorId: "doc-1",
        startAt: "2026-12-28T09:30:00+06:00",
        endAt: "2026-12-28T10:00:00+06:00",
        consultationMode: "Online",
        consultationFee: 1200,
        status: "available",
      },
      {
        id: "slot-afternoon",
        doctorId: "doc-1",
        startAt: "2026-12-28T14:00:00+06:00",
        endAt: "2026-12-28T14:30:00+06:00",
        consultationMode: "Online",
        consultationFee: 1200,
        status: "available",
      },
      {
        id: "slot-evening",
        doctorId: "doc-1",
        startAt: "2026-12-28T18:30:00+06:00",
        endAt: "2026-12-28T19:00:00+06:00",
        consultationMode: "Online",
        consultationFee: 1200,
        status: "available",
      },
    ];

    expect(isSlotInPast(slots[0], referenceNow)).toBe(true);
    expect(getDhakaHour(slots[1].startAt)).toBe(9);
    expect(getDhakaHour(slots[2].startAt)).toBe(14);
    expect(getDhakaHour(slots[3].startAt)).toBe(18);
    expect(getSlotDurationMinutes(slots[1])).toBe(30);

    const grouped = groupSlotsByPeriod(slots, referenceNow);
    expect(grouped.morning.map((s) => s.id)).toEqual(["slot-morning"]);
    expect(grouped.afternoon.map((s) => s.id)).toEqual(["slot-afternoon"]);
    expect(grouped.evening.map((s) => s.id)).toEqual(["slot-evening"]);
  });
});

describe("AppointmentCalendar and AppointmentBookingPanel interactions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.current = {
      user: null,
      isAuthenticated: false,
      role: null,
    };
  });

  it("disables past dates, supports month navigation, and supports keyboard ArrowRight date selection", async () => {
    const user = userEvent.setup();
    const onSelectDate = vi.fn();
    const onMonthChange = vi.fn();

    render(
      <AppointmentCalendar
        todayDateStr="2026-12-15"
        selectedDate="2026-12-15"
        availableDates={["2026-12-15", "2026-12-16"]}
        onSelectDate={onSelectDate}
        onMonthChange={onMonthChange}
      />
    );

    expect(screen.getByText("December 2026")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /previous month/i })).toBeDisabled();

    // Past date (Dec 14) must be disabled
    const pastBtn = screen.getByRole("button", { name: /14 December 2026/i });
    expect(pastBtn).toBeDisabled();

    // Keyboard ArrowRight on Dec 15 selects Dec 16
    const todayBtn = screen.getByRole("button", { name: /15 December 2026/i });
    todayBtn.focus();
    await user.keyboard("{ArrowRight}");
    expect(onSelectDate).toHaveBeenCalledWith("2026-12-16");

    // Navigate to next month (January 2027)
    await user.click(screen.getByRole("button", { name: /next month/i }));
    expect(screen.getByText("January 2027")).toBeInTheDocument();
    expect(onMonthChange).toHaveBeenCalledWith("2027-01");
  });

  it("renders Morning/Afternoon/Evening slots, updates slot fee summary, and enforces guest/patient/operator/admin Continue Booking rules", async () => {
    const user = userEvent.setup();
    const doctor = getDemoDoctorDetail("preview-doc-cardiology-1")!;
    const futureDate = addDaysToDateString(getDhakaTodayDateString(), 2);

    const slots: AppointmentSlot[] = [
      {
        id: "slot-m1",
        doctorId: doctor.id,
        clinicId: doctor.clinic.id,
        clinicName: doctor.clinic.name,
        startAt: `${futureDate}T09:30:00+06:00`,
        endAt: `${futureDate}T10:00:00+06:00`,
        consultationMode: "Online",
        consultationFee: 1350, // Distinct slot-level fee vs doctor base 1500
        status: "available",
      },
      {
        id: "slot-a1",
        doctorId: doctor.id,
        clinicId: doctor.clinic.id,
        startAt: `${futureDate}T14:30:00+06:00`,
        endAt: `${futureDate}T15:00:00+06:00`,
        consultationMode: "Online",
        consultationFee: 1350,
        status: "booked",
      },
      {
        id: "slot-e1",
        doctorId: doctor.id,
        clinicId: doctor.clinic.id,
        startAt: `${futureDate}T18:30:00+06:00`,
        endAt: `${futureDate}T19:00:00+06:00`,
        consultationMode: "Online",
        consultationFee: 1450,
        status: "available",
      },
    ];

    const onSelectSlot = vi.fn();
    const onSelectMode = vi.fn();

    const baseProps = {
      doctor,
      selectedMode: "Online" as const,
      onSelectMode,
      selectedDate: futureDate,
      onSelectDate: vi.fn(),
      onMonthChange: vi.fn(),
      availableDates: [futureDate],
      unavailableDates: [],
      slots,
      selectedSlot: null as AppointmentSlot | null,
      onSelectSlot,
      isLoadingSlots: false,
      isErrorSlots: false,
      onRetrySlots: vi.fn(),
      nextAvailableDate: null,
      staleSlotNotice: null,
    };

    const { rerender } = render(<AppointmentBookingPanel {...baseProps} />);

    // Morning, Afternoon, Evening headings appear; booked slot disabled
    expect(screen.getByText("Morning")).toBeInTheDocument();
    expect(screen.getByText("Afternoon")).toBeInTheDocument();
    expect(screen.getByText("Evening")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /2:30 PM, unavailable/i })).toBeDisabled();

    // Before selecting a slot, Continue Booking is disabled
    expect(
      screen.getByRole("button", { name: /continue booking/i })
    ).toBeDisabled();

    // Select morning slot
    await user.click(screen.getByRole("button", { name: /9:30 AM/i }));
    expect(onSelectSlot).toHaveBeenCalledWith(slots[0]);

    // Rerender with selected slot -> guest sees login link preserving slotId in returnTo
    rerender(
      <AppointmentBookingPanel {...baseProps} selectedSlot={slots[0]} />
    );

    expect(screen.getByLabelText(/selected appointment summary/i)).toHaveTextContent(
      /1,350/
    );
    expect(
      screen.getByRole("link", { name: /continue booking/i })
    ).toHaveAttribute(
      "href",
      `/login?returnTo=${encodeURIComponent(`/book/${doctor.id}?slotId=slot-m1`)}`
    );

    // Authenticated Patient -> direct /book/[doctorId]?slotId=slot-m1
    mockAuthState.current = {
      user: {
        id: "pat-1",
        name: "Patient User",
        email: "pat@example.com",
        profileImage: null,
        role: "patient",
        accountStatus: "active",
      },
      isAuthenticated: true,
      role: "patient",
    };

    rerender(
      <AppointmentBookingPanel {...baseProps} selectedSlot={slots[0]} />
    );

    expect(
      screen.getByRole("link", { name: /continue booking/i })
    ).toHaveAttribute("href", `/book/${doctor.id}?slotId=slot-m1`);

    // Authenticated Operator -> patient-only toast, no unauthorized navigation
    mockAuthState.current = {
      user: {
        id: "op-1",
        name: "Dr. Operator",
        email: "op@example.com",
        profileImage: null,
        role: "operator",
        accountStatus: "active",
      },
      isAuthenticated: true,
      role: "operator",
    };

    rerender(
      <AppointmentBookingPanel {...baseProps} selectedSlot={slots[0]} />
    );

    await user.click(screen.getByRole("button", { name: /continue booking/i }));
    expect(toast.info).toHaveBeenCalledWith(
      expect.stringMatching(/patient accounts/i),
      expect.anything()
    );
  });

  it("displays helpful zero-slots message and Next Available Date action when a date has no open slots", async () => {
    const user = userEvent.setup();
    const doctor = getDemoDoctorDetail("preview-doc-cardiology-1")!;
    const today = getDhakaTodayDateString();
    const nextDate = addDaysToDateString(today, 2);
    const onSelectDate = vi.fn();

    render(
      <AppointmentBookingPanel
        doctor={doctor}
        selectedMode="In-Person"
        onSelectMode={vi.fn()}
        selectedDate={today}
        onSelectDate={onSelectDate}
        onMonthChange={vi.fn()}
        availableDates={[nextDate]}
        unavailableDates={[today]}
        slots={[]}
        selectedSlot={null}
        onSelectSlot={vi.fn()}
        isLoadingSlots={false}
        isErrorSlots={false}
        onRetrySlots={vi.fn()}
        nextAvailableDate={nextDate}
      />
    );

    expect(
      screen.getByText(/No appointments are available on this date\./i)
    ).toBeInTheDocument();

    const jumpBtn = screen.getByRole("button", { name: /next available/i });
    await user.click(jumpBtn);
    expect(onSelectDate).toHaveBeenCalledWith(nextDate);
  });
});
