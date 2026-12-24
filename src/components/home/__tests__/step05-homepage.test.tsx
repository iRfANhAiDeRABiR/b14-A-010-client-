import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AiAssistantPromo } from "@/components/home/ai-assistant-promo";
import { AnimatedCounter } from "@/components/home/animated-counter";
import { FinalCta } from "@/components/home/final-cta";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { TestimonialCard } from "@/components/home/testimonial-card";
import { TestimonialSlider } from "@/components/home/testimonial-slider";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { TrustMetrics } from "@/components/home/trust-metrics";
import type { AuthenticationState } from "@/features/auth/types/auth.types";
import { homepageService } from "@/features/homepage/services/homepage.service";
import type {
  HomepageOverviewData,
  PublicTestimonial,
} from "@/features/homepage/types/homepage.types";
import { ApiClientError } from "@/lib/api";

const mockAuthState = vi.hoisted<{ current: Partial<AuthenticationState> }>(
  () => ({
    current: { user: null, isAuthenticated: false, role: null },
  })
);

const mockDemoMode = vi.hoisted(() => ({ enabled: false }));

const mockEmblaApi = vi.hoisted(() => ({
  scrollPrev: vi.fn(),
  scrollNext: vi.fn(),
  scrollTo: vi.fn(),
  canScrollPrev: vi.fn(() => true),
  canScrollNext: vi.fn(() => true),
  selectedScrollSnap: vi.fn(() => 0),
  scrollSnapList: vi.fn(() => [0, 1, 2]),
  on: vi.fn(),
  off: vi.fn(),
}));

vi.mock("embla-carousel-react", () => ({
  default: () => [vi.fn(), mockEmblaApi],
}));

vi.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: () => mockAuthState.current,
}));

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

vi.mock("@/features/homepage/services/homepage.service", async (importOriginal) => {
  const actual = await importOriginal<
    typeof import("@/features/homepage/services/homepage.service")
  >();
  return {
    ...actual,
    homepageService: {
      getOverview: vi.fn(),
    },
  };
});

function renderWithQuery(ui: React.ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
  );
}

const SAMPLE_TESTIMONIALS: PublicTestimonial[] = [
  {
    id: "t1",
    displayName: "Nusrat A.",
    avatar: null,
    rating: 5,
    comment: "Smooth specialist discovery and straightforward appointment booking.",
    department: "Dermatology",
    verifiedConsultation: true,
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "t2",
    displayName: "Tanvir H.",
    avatar: null,
    rating: 4,
    comment:
      "This is a deliberately detailed patient review exceeding one hundred and eighty characters so that we can confirm the accessible expandable Read More toggle reveals the complete feedback without abruptly truncating important context for readers.",
    department: "Cardiology",
    verifiedConsultation: true,
    createdAt: "2026-12-05T10:00:00.000Z",
  },
];

describe("Step 05 Homepage Sections (isolated mocked services)", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockDemoMode.enabled = false;
    mockAuthState.current = { user: null, isAuthenticated: false, role: null };
    mockEmblaApi.canScrollPrev.mockReturnValue(true);
    mockEmblaApi.canScrollNext.mockReturnValue(true);
    mockEmblaApi.selectedScrollSnap.mockReturnValue(0);
    mockEmblaApi.scrollSnapList.mockReturnValue([0, 1]);
  });

  it("renders HowCareSyncWorks with exact four required steps in order and link to /how-it-works", () => {
    render(<HowItWorksSection />);

    const headings = screen.getAllByRole("heading", { level: 3 });
    expect(headings.map((h) => h.textContent)).toEqual([
      "Find Doctor",
      "Pick Slot",
      "Instant Payment",
      "Get Consultation",
    ]);

    expect(
      screen.getByRole("link", { name: /learn more about how it works/i })
    ).toHaveAttribute("href", "/how-it-works");
  });

  it("formats AnimatedCounter values accurately for integers, decimals, percentages, zero, and large values", () => {
    const { rerender } = render(<AnimatedCounter value={1248} />);
    expect(screen.getAllByText("1,248").length).toBeGreaterThanOrEqual(1);

    rerender(<AnimatedCounter value={97.5} decimals={1} suffix="%" />);
    expect(screen.getAllByText("97.5%").length).toBeGreaterThanOrEqual(1);

    rerender(<AnimatedCounter value={0} />);
    expect(screen.getAllByText("0").length).toBeGreaterThanOrEqual(1);

    rerender(<AnimatedCounter value={1250000} />);
    expect(screen.getAllByText("1,250,000").length).toBeGreaterThanOrEqual(1);
  });

  it("shares one /api/home query across TrustMetrics and TestimonialsSection, handles errors/retry, and handles missing satisfaction", async () => {
    const user = userEvent.setup();
    const overview: HomepageOverviewData = {
      metrics: {
        completedConsultations: 0,
        verifiedDoctors: 24,
        activeDepartments: 6,
        satisfactionPercentage: null,
        averageRating: null,
        ratingCount: 0,
      },
      testimonials: SAMPLE_TESTIMONIALS,
    };

    vi.mocked(homepageService.getOverview)
      .mockRejectedValueOnce(
        new ApiClientError({
          status: 0,
          message: "Network Error",
          isNetworkError: true,
        })
      )
      .mockResolvedValueOnce(overview);

    renderWithQuery(
      <>
        <TrustMetrics />
        <TestimonialsSection />
      </>
    );

    expect(
      await screen.findByText(/couldn't load live platform metrics/i)
    ).toBeInTheDocument();

    const retryButtons = screen.getAllByRole("button", { name: /try again/i });
    await user.click(retryButtons[0]);

    expect(
      await screen.findByText("Awaiting patient reviews")
    ).toBeInTheDocument();
    expect(await screen.findByText("Nusrat A.")).toBeInTheDocument();

    // Shared query should only have run twice total (initial failure + single retry)
    expect(homepageService.getOverview).toHaveBeenCalledTimes(2);
  });

  it("renders empty testimonials honestly and supports TestimonialCard initials fallback & Read more toggle", async () => {
    const user = userEvent.setup();
    vi.mocked(homepageService.getOverview).mockResolvedValueOnce({
      metrics: null,
      testimonials: [],
    });

    renderWithQuery(<TestimonialsSection />);
    expect(
      await screen.findByText("No patient reviews have been published yet.")
    ).toBeInTheDocument();

    render(<TestimonialCard testimonial={SAMPLE_TESTIMONIALS[1]} />);
    expect(screen.getByText("TH")).toBeInTheDocument();
    const readMoreBtn = screen.getByRole("button", { name: /read more/i });
    await user.click(readMoreBtn);
    expect(
      screen.getByRole("button", { name: /show less/i })
    ).toBeInTheDocument();
  });

  it("hides slider controls when only 1 snap exists and wires Prev/Next/Dots/Pause controls when multiple snaps exist", async () => {
    const user = userEvent.setup();
    mockEmblaApi.scrollSnapList.mockReturnValueOnce([0]);

    const { unmount } = render(
      <TestimonialSlider testimonials={[SAMPLE_TESTIMONIALS[0]]} />
    );
    expect(
      screen.queryByRole("button", { name: /next testimonial/i })
    ).not.toBeInTheDocument();
    unmount();

    mockEmblaApi.scrollSnapList.mockReturnValue([0, 1]);
    render(<TestimonialSlider testimonials={SAMPLE_TESTIMONIALS} />);

    await user.click(screen.getByRole("button", { name: /next testimonial/i }));
    expect(mockEmblaApi.scrollNext).toHaveBeenCalledTimes(1);

    await user.click(
      screen.getByRole("button", { name: /previous testimonial/i })
    );
    expect(mockEmblaApi.scrollPrev).toHaveBeenCalledTimes(1);

    await user.click(
      screen.getByRole("tab", { name: /go to testimonial slide 2/i })
    );
    expect(mockEmblaApi.scrollTo).toHaveBeenCalledWith(1);

    const toggleAutoplay = screen.getByRole("button", {
      name: /resume testimonial slider/i,
    });
    await user.click(toggleAutoplay);
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /pause testimonial slider/i })
      ).toBeInTheDocument();
    });
  });

  it("renders AiAssistantPromo with example conversation label, medical disclaimer, /ai-assistant link, and no fake live chat input", () => {
    render(<AiAssistantPromo />);

    expect(screen.getByText("Example conversation")).toBeInTheDocument();
    expect(
      screen.getByText(
        "AI guidance is informational and does not replace professional medical advice."
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /explore ai health assistant/i })
    ).toHaveAttribute("href", "/ai-assistant");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("adapts FinalCta secondary action for guest, patient, operator, and admin roles", () => {
    const { rerender } = render(<FinalCta />);
    expect(
      screen.getByRole("link", { name: /create an account/i })
    ).toHaveAttribute("href", "/register");

    for (const [role, label, href] of [
      ["patient", "My Dashboard", "/dashboard/patient"],
      ["operator", "Doctor Dashboard", "/dashboard/operator"],
      ["admin", "Admin Dashboard", "/dashboard/admin"],
    ] as const) {
      mockAuthState.current = {
        user: {
          id: `u_${role}`,
          name: `User ${role}`,
          email: `${role}@example.com`,
          profileImage: null,
          role,
          accountStatus: "active",
        },
        isAuthenticated: true,
        role,
      };

      rerender(<FinalCta />);
      expect(screen.getByRole("link", { name: label })).toHaveAttribute(
        "href",
        href
      );
    }
  });
});
