import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { HeroSection } from "@/components/home/hero-section";
import { departmentService } from "@/features/departments/services/department.service";
import { doctorService } from "@/features/doctors/services/doctor.service";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("next/image", () => ({
  default: ({
    alt,
    src,
  }: {
    alt: string;
    src: string;
    fill?: boolean;
    priority?: boolean;
    sizes?: string;
    className?: string;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} />
  ),
}));

vi.mock("@/features/departments/services/department.service", () => ({
  departmentService: {
    getDepartments: vi.fn(),
  },
}));

vi.mock("@/features/doctors/services/doctor.service", () => ({
  doctorService: {
    getFeaturedDoctors: vi.fn(),
    searchDoctors: vi.fn(),
  },
}));

function renderHero() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <HeroSection />
    </QueryClientProvider>
  );
}

describe("HeroSection & HeroSearch (isolated mocked services)", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    Element.prototype.scrollIntoView = vi.fn();
    vi.mocked(departmentService.getDepartments).mockResolvedValue([
      {
        id: "d1",
        name: "Cardiology",
        slug: "cardiology",
        description: "Heart and cardiovascular care.",
        icon: "heart-pulse",
        isActive: true,
      },
      {
        id: "d2",
        name: "Neurology",
        slug: "neurology",
        description: "Brain and nervous system care.",
        icon: "brain",
        isActive: true,
      },
      {
        id: "d3",
        name: "General Medicine",
        slug: "general-medicine",
        description: "Primary care.",
        icon: "stethoscope",
        isActive: true,
      },
    ]);
    vi.mocked(doctorService.searchDoctors).mockResolvedValue({
      success: true,
      message: "OK",
      data: [],
      meta: { page: 1, limit: 4, total: 0, totalPages: 0 },
    });
  });

  it("renders hero headline, photography, CTAs, and popular search links", () => {
    renderHero();

    expect(
      screen.getByRole("heading", { level: 1, name: /find the right doctor/i })
    ).toBeInTheDocument();
    expect(
      screen.getByAltText(/smiling caresync medical specialist/i)
    ).toHaveAttribute("src", "/images/hero/hero-specialist.jpg");
    expect(
      screen.getByRole("link", { name: /how it works/i })
    ).toHaveAttribute("href", "/how-it-works");
    expect(
      screen.getByRole("link", { name: "General Medicine" })
    ).toHaveAttribute("href", "/doctors?department=General%20Medicine");
  });

  it("focuses specialty input when Find a Specialist CTA is clicked", async () => {
    const user = userEvent.setup();
    renderHero();

    await user.click(
      screen.getByRole("button", { name: /find a specialist/i })
    );
    expect(screen.getByLabelText(/doctor or specialty/i)).toHaveFocus();
  });

  it("navigates to /doctors on empty search submission", async () => {
    const user = userEvent.setup();
    renderHero();

    await user.click(
      screen.getByRole("button", { name: /search specialists/i })
    );
    expect(mockPush).toHaveBeenCalledWith("/doctors");
  });

  it("navigates with encoded search, location, and combined query parameters", async () => {
    const user = userEvent.setup();
    renderHero();

    const specialtyInput = screen.getByLabelText(/doctor or specialty/i);
    const cityInput = screen.getByLabelText(/city or location/i);
    const submitBtn = screen.getByRole("button", {
      name: /search specialists/i,
    });

    await user.type(specialtyInput, "  Cardiology  ");
    await user.type(cityInput, "Dhaka");
    await user.click(submitBtn);

    expect(mockPush).toHaveBeenCalledWith(
      "/doctors?search=Cardiology&location=Dhaka"
    );

    await user.clear(specialtyInput);
    await user.clear(cityInput);
    await user.type(specialtyInput, "Diabetes");
    await user.keyboard("{Enter}");

    expect(mockPush).toHaveBeenLastCalledWith("/doctors?search=Diabetes");
  });

  it("supports searching by city only", async () => {
    const user = userEvent.setup();
    renderHero();

    const cityInput = screen.getByLabelText(/city or location/i);
    await user.type(cityInput, "Sylhet");
    await user.click(
      screen.getByRole("button", { name: /search specialists/i })
    );

    expect(mockPush).toHaveBeenCalledWith("/doctors?location=Sylhet");
  });

  it("filters specialty suggestions and supports keyboard ArrowDown, Enter, and Escape", async () => {
    const user = userEvent.setup();
    renderHero();

    const specialtyInput = screen.getByLabelText(/doctor or specialty/i);
    await user.click(specialtyInput);
    await user.type(specialtyInput, "Neuro");

    expect(
      await screen.findByRole("option", { name: /neurology/i })
    ).toBeInTheDocument();

    await user.keyboard("{ArrowDown}{Enter}");
    expect(specialtyInput).toHaveValue("Neurology");

    await user.clear(specialtyInput);
    await user.type(specialtyInput, "Card");
    expect(
      await screen.findByRole("option", { name: /cardiology/i })
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});
