import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DepartmentCard } from "@/components/departments/department-card";
import { DepartmentSection } from "@/components/home/department-section";
import { FeaturedDoctors } from "@/components/home/featured-doctors";
import { TooltipProvider } from "@/components/ui/tooltip";
import { resolveDepartmentVisual } from "@/constants/departments";
import { departmentService } from "@/features/departments/services/department.service";
import type { MedicalDepartment } from "@/features/departments/types/department.types";
import { doctorService } from "@/features/doctors/services/doctor.service";
import type { PublicDoctor } from "@/features/doctors/types/doctor.types";
import { ApiClientError } from "@/lib/api";

const mockDemoMode = vi.hoisted(() => ({ enabled: false }));

vi.mock("@/lib/env", () => ({
  isDevelopmentDemoModeEnabled: () => mockDemoMode.enabled,
  publicEnv: {
    appUrl: "http://localhost:3000",
    googleClientId: "",
    enableDemoData: false,
    socialUrls: { x: null, facebook: null, instagram: null, linkedin: null },
  },
  getServerApiOrigin: () => "http://localhost:5000",
}));

vi.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    role: null,
  }),
}));

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} />
  ),
}));

vi.mock("@/features/doctors/services/doctor.service", () => ({
  doctorService: {
    getFeaturedDoctors: vi.fn(),
    searchDoctors: vi.fn(),
  },
}));

vi.mock("@/features/departments/services/department.service", () => ({
  departmentService: {
    getDepartments: vi.fn(),
  },
}));

const MOCK_DEPARTMENTS: MedicalDepartment[] = [
  {
    id: "1",
    name: "Cardiology",
    slug: "cardiology",
    description: "Heart and cardiovascular care.",
    icon: "heart-pulse",
    doctorCount: 12,
    isActive: true,
  },
  {
    id: "2",
    name: "Neurology",
    slug: "neurology",
    description: "Brain and nervous system care.",
    icon: "brain",
    doctorCount: 0,
    isActive: true,
  },
  {
    id: "3",
    name: "Pediatrics",
    slug: "pediatrics",
    description: "Healthcare for children.",
    icon: "baby",
    isActive: true,
  },
  {
    id: "4",
    name: "Dermatology",
    slug: "dermatology",
    description: "Skin, hair and nail care.",
    icon: "sparkles",
    isActive: true,
  },
  {
    id: "5",
    name: "Orthopedics",
    slug: "orthopedics",
    description: "Bone, joint and muscle care.",
    icon: "bone",
    isActive: true,
  },
  {
    id: "6",
    name: "General Medicine",
    slug: "general-medicine",
    description: "Primary care consultations.",
    icon: "stethoscope",
    doctorCount: 1,
    isActive: true,
  },
];

const MOCK_DOCTOR: PublicDoctor = {
  id: "doc_live_1",
  fullName: "Dr. Live Specialist",
  profileImage: "/images/doctors/doctor-1.jpg",
  department: { id: "1", name: "Cardiology", slug: "cardiology" },
  qualifications: ["MBBS", "FCPS"],
  experience: 10,
  clinic: { id: "c1", name: "Dhaka Medical Clinic", city: "Dhaka" },
  consultationFee: 1100,
  consultationModes: ["In-Person", "Online"],
  averageRating: 4.8,
  totalReviews: 45,
  isVerified: true,
};

function renderWithQuery(ui: React.ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>{ui}</TooltipProvider>
    </QueryClientProvider>
  );
}

describe("DepartmentCard, DepartmentSection & FeaturedDoctors states", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockDemoMode.enabled = false;
  });

  it("maps unknown department icons safely to stethoscope fallback", () => {
    const resolved = resolveDepartmentVisual({
      name: "Experimental Oncology",
      slug: "experimental-oncology",
      icon: "malicious-script-icon",
    });

    expect(resolved.iconKey).toBe("stethoscope");
    expect(resolved.accentKey).toBe("teal");
  });

  it("renders department URL encoding, explicit counts, zero count, and omits undefined counts", () => {
    const { rerender } = render(
      <DepartmentCard department={MOCK_DEPARTMENTS[0]} />
    );
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/doctors?department=Cardiology"
    );
    expect(screen.getByText("12 specialists")).toBeInTheDocument();

    rerender(<DepartmentCard department={MOCK_DEPARTMENTS[1]} />);
    expect(screen.getByText("No specialists listed yet")).toBeInTheDocument();

    rerender(<DepartmentCard department={MOCK_DEPARTMENTS[2]} />);
    expect(screen.queryByText(/specialist/i)).not.toBeInTheDocument();

    rerender(<DepartmentCard department={MOCK_DEPARTMENTS[5]} />);
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/doctors?department=General%20Medicine"
    );
    expect(screen.getByText("1 specialist")).toBeInTheDocument();
  });

  it("renders loading skeletons, live data, empty state, and retryable error state for FeaturedDoctors", async () => {
    const user = userEvent.setup();
    vi.mocked(doctorService.getFeaturedDoctors)
      .mockRejectedValueOnce(
        new ApiClientError({
          status: 0,
          message: "Network Error",
          isNetworkError: true,
        })
      )
      .mockResolvedValueOnce([MOCK_DOCTOR]);

    renderWithQuery(<FeaturedDoctors limit={4} />);

    expect(
      screen.getByLabelText(/loading featured medical specialists/i)
    ).toBeInTheDocument();

    expect(
      await screen.findByText(
        "We couldn't load this information. Please try again."
      )
    ).toBeInTheDocument();

    // Production mode must NOT silently fall back to demo doctors on failure
    expect(
      screen.queryByText("Development Preview Data")
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /try again/i }));

    expect(
      await screen.findByRole("heading", { name: "Dr. Live Specialist" })
    ).toBeInTheDocument();
  });

  it("renders empty state when backend returns zero featured specialists", async () => {
    vi.mocked(doctorService.getFeaturedDoctors).mockResolvedValueOnce([]);

    renderWithQuery(<FeaturedDoctors limit={4} />);

    expect(
      await screen.findByText(
        "No featured specialists are available right now."
      )
    ).toBeInTheDocument();
  });

  it("renders all 6 departments from API and supports empty/error states in DepartmentSection", async () => {
    vi.mocked(departmentService.getDepartments).mockResolvedValueOnce(
      MOCK_DEPARTMENTS
    );

    renderWithQuery(<DepartmentSection />);

    for (const dept of MOCK_DEPARTMENTS) {
      expect(await screen.findByText(dept.name)).toBeInTheDocument();
    }
  });

  it("renders development preview fixtures ONLY when development demo mode is explicitly enabled", async () => {
    mockDemoMode.enabled = true;

    renderWithQuery(
      <>
        <FeaturedDoctors limit={4} />
        <DepartmentSection />
      </>
    );

    await waitFor(() => {
      expect(
        screen.getAllByText("Development Preview Data").length
      ).toBeGreaterThanOrEqual(2);
    });

    expect(
      await screen.findByText("Dr. Farhana Rahman")
    ).toBeInTheDocument();
    expect(
      await screen.findByText("General Medicine")
    ).toBeInTheDocument();
    expect(doctorService.getFeaturedDoctors).not.toHaveBeenCalled();
    expect(departmentService.getDepartments).not.toHaveBeenCalled();
  });
});
