import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import { availabilityService } from "@/features/appointments/services/availability.service";
import { ClinicDetails } from "@/features/clinics/components/clinic-details";
import { ClinicDirectory } from "@/features/clinics/components/clinic-directory";
import {
  DEMO_CLINICS,
  getDemoClinicById,
  queryDemoClinics,
} from "@/features/clinics/fixtures/demo-clinics";
import { clinicService } from "@/features/clinics/services/clinic.service";
import { buildSafeDirectionsUrl } from "@/features/clinics/utils/clinic.utils";
import { DEMO_DEPARTMENTS } from "@/features/departments/fixtures/demo-departments";
import { departmentService } from "@/features/departments/services/department.service";
import { DoctorProfileView } from "@/features/doctors/components/doctor-profile-view";
import {
  getDemoDoctorAvailability,
  getDemoDoctorDetail,
  getDemoDoctorReviews,
  getDemoMonthlyAvailability,
  getDemoRelatedDoctors,
} from "@/features/doctors/fixtures/demo-doctor-details";
import { queryDemoDoctorsCatalog } from "@/features/doctors/fixtures/demo-doctors-catalog";
import { doctorService } from "@/features/doctors/services/doctor.service";
import { ApiClientError } from "@/lib/api";

const routerUrl = vi.hoisted(() => ({ current: "/clinics" }));
const pushSpy = vi.fn((url: string) => {
  routerUrl.current = url;
});
const replaceSpy = vi.fn((url: string) => {
  routerUrl.current = url;
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushSpy,
    replace: replaceSpy,
    prefetch: vi.fn(),
  }),
  usePathname: () => routerUrl.current.split("?")[0],
  useSearchParams: () => {
    const qIndex = routerUrl.current.indexOf("?");
    return new URLSearchParams(
      qIndex >= 0 ? routerUrl.current.slice(qIndex + 1) : ""
    );
  },
}));

vi.mock("@/lib/env", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/env")>();
  return {
    ...actual,
    isDevelopmentDemoModeEnabled: () => false,
  };
});

vi.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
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
    getDoctorById: vi.fn(),
    getDoctorReviews: vi.fn(),
    getRelatedDoctors: vi.fn(),
    searchDoctors: vi.fn(),
    getLocations: vi.fn(),
  },
}));

vi.mock("@/features/appointments/services/availability.service", () => ({
  availabilityService: {
    getDoctorAvailability: vi.fn(),
    getMonthlyAvailabilitySummary: vi.fn(),
  },
}));

vi.mock("@/features/clinics/services/clinic.service", () => ({
  clinicService: {
    getClinics: vi.fn(),
    getClinicById: vi.fn(),
  },
}));

vi.mock("@/features/departments/services/department.service", () => ({
  departmentService: {
    getDepartments: vi.fn(),
  },
}));

function renderWithProviders(ui: React.ReactNode) {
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

describe("DoctorProfileView, Reviews, Related Doctors & Clinic Directory", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    routerUrl.current = "/clinics";

    vi.mocked(departmentService.getDepartments).mockResolvedValue([
      ...DEMO_DEPARTMENTS,
    ]);
    vi.mocked(doctorService.getLocations).mockResolvedValue([
      "Dhaka",
      "Chattogram",
      "Sylhet",
      "Khulna",
    ]);
    vi.mocked(doctorService.getDoctorById).mockImplementation(async (id) => {
      const detail = getDemoDoctorDetail(id);
      if (!detail) {
        throw new ApiClientError({ status: 404, message: "Not found" });
      }
      return detail;
    });
    vi.mocked(doctorService.getDoctorReviews).mockImplementation(
      async (id, params) =>
        getDemoDoctorReviews(id, params?.page, params?.limit, params?.sort)
    );
    vi.mocked(doctorService.getRelatedDoctors).mockImplementation(
      async (id, limit) => getDemoRelatedDoctors(id, limit)
    );
    vi.mocked(availabilityService.getDoctorAvailability).mockImplementation(
      async ({ doctorId, date, mode }) =>
        getDemoDoctorAvailability(doctorId, date, mode)
    );
    vi.mocked(
      availabilityService.getMonthlyAvailabilitySummary
    ).mockImplementation(async ({ doctorId, month, mode }) =>
      getDemoMonthlyAvailability(doctorId, month, mode)
    );
    vi.mocked(clinicService.getClinics).mockImplementation(async (filters) =>
      queryDemoClinics({
        search: filters?.search,
        location: filters?.location,
        department: filters?.department,
        category: filters?.category,
        page: filters?.page ?? 1,
        limit: filters?.limit ?? 9,
      })
    );
    vi.mocked(clinicService.getClinicById).mockImplementation(async (id) => {
      const clinic = getDemoClinicById(id);
      if (!clinic) {
        throw new ApiClientError({ status: 404, message: "Clinic not found" });
      }
      return clinic;
    });
    vi.mocked(doctorService.searchDoctors).mockImplementation(async (params) =>
      queryDemoDoctorsCatalog({
        clinicId: params.clinicId,
        sort: params.sort ?? "rating",
        page: params.page ?? 1,
        limit: params.limit ?? 8,
      })
    );
  });

  it("renders complete doctor profile, biography Read More toggle, qualifications, clinic directions, review summary & related doctors", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <DoctorProfileView doctorId="preview-doc-cardiology-1" />
    );

    expect(
      await screen.findByRole("heading", { name: "Dr. Farhana Rahman" })
    ).toBeInTheDocument();

    expect(screen.getByText("Verified Specialist")).toBeInTheDocument();
    expect(screen.getByText("Education & Qualifications")).toBeInTheDocument();
    expect(screen.getByText("Professional Experience")).toBeInTheDocument();
    expect(
      screen.getByText("Specialties & Areas of Practice")
    ).toBeInTheDocument();
    expect(screen.getByText("Clinic Information")).toBeInTheDocument();

    // Expand long biography
    const readMoreBtn = screen.getByRole("button", { name: /read more/i });
    await user.click(readMoreBtn);
    expect(screen.getByRole("button", { name: /show less/i })).toBeInTheDocument();

    // Review aggregate summary + distribution bars rendered independently
    expect(await screen.findByText(/Based on 128 reviews/i)).toBeInTheDocument();
    expect(screen.getByLabelText("Rating breakdown")).toBeInTheDocument();

    // Related specialists section rendered (excluding current doctor)
    expect(
      await screen.findByRole("heading", {
        name: /other specialists you may consider/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /view clinic/i })
    ).toHaveAttribute("href", "/clinics/preview-clinic-1");
  });

  it("handles missing doctor (404), unverified doctor, missing biography, and empty patient reviews gracefully", async () => {
    renderWithProviders(<DoctorProfileView doctorId="missing-doctor-id" />);

    expect(
      await screen.findByRole("heading", { name: /specialist unavailable/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /browse specialists/i })
    ).toHaveAttribute("href", "/doctors");

    // Unrated doctor with missing biography and missing image
    renderWithProviders(
      <DoctorProfileView doctorId="preview-doc-dermatology-15" />
    );

    expect(
      await screen.findByRole("heading", { name: "Dr. Sharmin Sultana" })
    ).toBeInTheDocument();
    expect(screen.queryByText("About the Doctor")).not.toBeInTheDocument();
    expect(
      await screen.findByText("No patient reviews yet.")
    ).toBeInTheDocument();
  });

  it("keeps doctor profile visible when independent patient reviews query fails, and allows retry", async () => {
    const user = userEvent.setup();
    vi.mocked(doctorService.getDoctorReviews).mockRejectedValueOnce(
      new ApiClientError({ status: 500, message: "Review service down" })
    );

    renderWithProviders(
      <DoctorProfileView doctorId="preview-doc-cardiology-1" />
    );

    expect(
      await screen.findByRole("heading", { name: "Dr. Farhana Rahman" })
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/Unable to load patient reviews right now/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /try again/i }));
    expect(await screen.findByText(/Based on 128 reviews/i)).toBeInTheDocument();
  });

  it("renders Clinics & Departments directory, validates safe directions links, and loads clinic-scoped specialists", async () => {
    // Validate safe directions helper rejects out-of-bounds coordinates and encodes addresses safely
    expect(
      buildSafeDirectionsUrl({
        name: "United Heart",
        address: "Gulshan-2",
        city: "Dhaka",
        coordinates: { lat: 23.7925, lng: 90.4078 },
      })
    ).toBe("https://www.google.com/maps/search/?api=1&query=23.7925%2C90.4078");
    expect(
      buildSafeDirectionsUrl({
        name: "Clinic A",
        coordinates: { lat: 999, lng: 999 },
      })
    ).toBe("https://www.google.com/maps/search/?api=1&query=Clinic%20A");
    expect(buildSafeDirectionsUrl({})).toBeNull();

    // Clinics directory renders departments + all demo clinics
    renderWithProviders(<ClinicDirectory />);
    expect(
      await screen.findByRole("heading", {
        name: /explore clinics & departments/i,
      })
    ).toBeInTheDocument();
    expect(
      await screen.findByText(DEMO_CLINICS[0].name)
    ).toBeInTheDocument();

    const findDoctorsLinks = screen.getAllByRole("link", {
      name: /find doctors/i,
    });
    expect(findDoctorsLinks[0]).toHaveAttribute(
      "href",
      "/doctors?clinicId=preview-clinic-1"
    );
  });

  it("renders ClinicDetails with services, departments, affiliated clinic doctors, and Clinic unavailable state on 404", async () => {
    renderWithProviders(<ClinicDetails clinicId="preview-clinic-1" />);

    expect(
      await screen.findByRole("heading", {
        name: "United Heart & Vascular Care",
      })
    ).toBeInTheDocument();
    expect(screen.getByText("Available Services")).toBeInTheDocument();

    await waitFor(() => {
      expect(doctorService.searchDoctors).toHaveBeenCalledWith(
        expect.objectContaining({ clinicId: "preview-clinic-1" }),
        expect.any(AbortSignal)
      );
    });

    expect(await screen.findByText("Dr. Farhana Rahman")).toBeInTheDocument();

    // Missing clinic -> Clinic unavailable
    renderWithProviders(<ClinicDetails clinicId="non-existent-clinic" />);
    expect(
      await screen.findByRole("heading", { name: /clinic unavailable/i })
    ).toBeInTheDocument();
  });
});
