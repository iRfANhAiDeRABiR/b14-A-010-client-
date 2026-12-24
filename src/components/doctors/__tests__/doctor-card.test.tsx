import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DoctorCard } from "@/components/doctors/doctor-card";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { PublicDoctor } from "@/features/doctors/types/doctor.types";
import type { AuthenticationState } from "@/features/auth/types/auth.types";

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

vi.mock("next/image", () => ({
  default: ({
    alt,
    src,
    onError,
  }: {
    alt: string;
    src: string;
    onError?: () => void;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} onError={onError} />
  ),
}));

const SAMPLE_DOCTOR: PublicDoctor = {
  id: "doc_123",
  fullName: "Dr. Farhana Rahman Chowdhury",
  professionalTitle: "Senior Cardiologist",
  profileImage: "/images/doctors/doctor-1.jpg",
  department: {
    id: "dept_1",
    name: "Cardiology",
    slug: "cardiology",
  },
  qualifications: ["MBBS", "MD (Cardiology)", "FCPS"],
  experience: 12,
  clinic: {
    id: "clinic_1",
    name: "United Heart Center",
    city: "Dhaka",
  },
  consultationFee: 1200,
  consultationModes: ["In-Person", "Online"],
  averageRating: 4.9,
  totalReviews: 128,
  isVerified: true,
};

function renderDoctorCard(props: React.ComponentProps<typeof DoctorCard>) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <DoctorCard {...props} />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

describe("DoctorCard (isolated test fixtures)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.current = {
      user: null,
      isAuthenticated: false,
      role: null,
    };
  });

  it("renders specialist details, verification badge, rating, experience, and BDT fee", () => {
    renderDoctorCard({ doctor: SAMPLE_DOCTOR });

    expect(
      screen.getByRole("heading", { name: "Dr. Farhana Rahman Chowdhury" })
    ).toBeInTheDocument();
    expect(screen.getByText("Cardiology")).toBeInTheDocument();
    expect(screen.getByText("MBBS, MD (Cardiology), FCPS")).toBeInTheDocument();
    expect(screen.getByText("Verified")).toBeInTheDocument();
    expect(screen.getByText("4.9")).toBeInTheDocument();
    expect(screen.getByText("(128 reviews)")).toBeInTheDocument();
    expect(screen.getByText("12 years of experience")).toBeInTheDocument();
    expect(screen.getByText("United Heart Center")).toBeInTheDocument();
    expect(screen.getByText("Dhaka")).toBeInTheDocument();
    expect(screen.getByText(/1,200/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /^view profile$/i })
    ).toHaveAttribute("href", "/doctors/doc_123");
    // Integrated SaveDoctorButton renders for guests pointing to safe login returnTo
    expect(
      screen.getByRole("link", { name: /save dr\. farhana rahman chowdhury/i })
    ).toHaveAttribute("href", "/login?returnTo=%2Fdoctors%2Fdoc_123");
  });

  it("omits verification badge when unverified, handles 0 reviews, singular experience, From fee, and missing image fallback", () => {
    renderDoctorCard({
      doctor: {
        ...SAMPLE_DOCTOR,
        id: "doc_unverified",
        fullName: "Dr. Arif Mahmud",
        profileImage: null,
        experience: 1,
        consultationFee: 800,
        feeVariesBySlot: true,
        averageRating: null,
        totalReviews: 0,
        isVerified: false,
      },
    });

    expect(screen.queryByText("Verified")).not.toBeInTheDocument();
    expect(screen.getByText("No reviews yet")).toBeInTheDocument();
    expect(screen.getByText("1 year of experience")).toBeInTheDocument();
    expect(screen.getByText(/From .*800/)).toBeInTheDocument();
    expect(screen.getByText("AM")).toBeInTheDocument();
  });

  it("routes guests to login with returnTo booking destination", () => {
    renderDoctorCard({ doctor: SAMPLE_DOCTOR });

    expect(screen.getByRole("link", { name: /book now/i })).toHaveAttribute(
      "href",
      "/login?returnTo=%2Fbook%2Fdoc_123"
    );
  });

  it("routes authenticated patients directly to /book/[doctorId]", () => {
    mockAuthState.current = {
      user: {
        id: "pat_1",
        name: "Patient One",
        email: "p@example.com",
        profileImage: null,
        role: "patient",
        accountStatus: "active",
      },
      isAuthenticated: true,
      role: "patient",
    };

    renderDoctorCard({ doctor: SAMPLE_DOCTOR });

    expect(screen.getByRole("link", { name: /book now/i })).toHaveAttribute(
      "href",
      "/book/doc_123"
    );
  });

  it("handles non-patient booking restriction gracefully for operator and admin roles", async () => {
    const user = userEvent.setup();
    mockAuthState.current = {
      user: {
        id: "op_1",
        name: "Dr. Operator",
        email: "op@example.com",
        profileImage: null,
        role: "operator",
        accountStatus: "active",
      },
      isAuthenticated: true,
      role: "operator",
    };

    renderDoctorCard({ doctor: SAMPLE_DOCTOR });

    const bookBtn = screen.getByRole("button", { name: /book now/i });
    await user.click(bookBtn);

    expect(toast.info).toHaveBeenCalledWith(
      expect.stringMatching(/patient accounts/i)
    );
  });
});
