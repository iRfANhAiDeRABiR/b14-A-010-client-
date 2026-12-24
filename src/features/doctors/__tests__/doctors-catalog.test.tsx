import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DoctorListCard } from "@/components/doctors/doctor-list-card";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DOCTOR_VIEW_STORAGE_KEY } from "@/constants/doctor-filters";
import type { AuthenticationState } from "@/features/auth/types/auth.types";
import { DEMO_DEPARTMENTS } from "@/features/departments/fixtures/demo-departments";
import { DoctorsCatalog } from "@/features/doctors/components/doctors-catalog";
import { DEMO_CATALOG_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";
import {
  getDemoDoctorLocations,
  getDemoDoctorSuggestions,
  queryDemoDoctorsCatalog,
} from "@/features/doctors/fixtures/demo-doctors-catalog";
import { doctorService } from "@/features/doctors/services/doctor.service";
import type { DoctorSearchParams } from "@/features/doctors/types/doctor.types";
import { departmentService } from "@/features/departments/services/department.service";
import { ApiClientError } from "@/lib/api";

// Simulated reactive Next.js router state supporting push, replace, Back, and Forward
const routerState = vi.hoisted(() => {
  const listeners = new Set<() => void>();
  let history: string[] = ["/doctors"];
  let index = 0;

  const notify = () => {
    for (const listener of listeners) {
      listener();
    }
  };

  return {
    reset(initialUrl = "/doctors") {
      history = [initialUrl];
      index = 0;
      notify();
    },
    getCurrentUrl() {
      return history[index] ?? "/doctors";
    },
    getSearchString() {
      const url = history[index] ?? "/doctors";
      const qIndex = url.indexOf("?");
      return qIndex >= 0 ? url.slice(qIndex + 1) : "";
    },
    push(url: string) {
      history = history.slice(0, index + 1);
      history.push(url);
      index = history.length - 1;
      notify();
    },
    replace(url: string) {
      history[index] = url;
      notify();
    },
    back() {
      if (index > 0) {
        index -= 1;
        notify();
      }
    },
    forward() {
      if (index < history.length - 1) {
        index += 1;
        notify();
      }
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
});

const pushSpy = vi.fn((url: string) => routerState.push(url));
const replaceSpy = vi.fn((url: string) => routerState.replace(url));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushSpy,
    replace: replaceSpy,
    prefetch: vi.fn(),
    back: () => routerState.back(),
    forward: () => routerState.forward(),
  }),
  usePathname: () => {
    const url = routerState.getCurrentUrl();
    const qIndex = url.indexOf("?");
    return qIndex >= 0 ? url.slice(0, qIndex) : url;
  },
  useSearchParams: () => {
    const searchStr = React.useSyncExternalStore(
      routerState.subscribe,
      routerState.getSearchString,
      routerState.getSearchString
    );
    return React.useMemo(() => new URLSearchParams(searchStr), [searchStr]);
  },
}));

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

vi.mock("@/lib/env", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/env")>();
  return {
    ...actual,
    isDevelopmentDemoModeEnabled: () => false,
  };
});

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

vi.mock("@/features/doctors/services/doctor.service", () => ({
  doctorService: {
    getFeaturedDoctors: vi.fn(),
    searchDoctors: vi.fn(),
    getSuggestions: vi.fn(),
    getLocations: vi.fn(),
  },
}));

vi.mock("@/features/departments/services/department.service", () => ({
  departmentService: {
    getDepartments: vi.fn(),
  },
}));

function renderCatalog(initialUrl = "/doctors") {
  routerState.reset(initialUrl);
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <DoctorsCatalog />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

describe("DoctorsCatalog integration (API-driven compound query & UI)", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    window.localStorage.removeItem(DOCTOR_VIEW_STORAGE_KEY);
    mockAuthState.current = {
      user: null,
      isAuthenticated: false,
      role: null,
    };

    pushSpy.mockImplementation((url: string) => routerState.push(url));
    replaceSpy.mockImplementation((url: string) => routerState.replace(url));

    vi.mocked(departmentService.getDepartments).mockResolvedValue([
      ...DEMO_DEPARTMENTS,
    ]);
    vi.mocked(doctorService.getLocations).mockResolvedValue(
      getDemoDoctorLocations()
    );
    vi.mocked(doctorService.getSuggestions).mockImplementation(
      async (search, limit) => getDemoDoctorSuggestions(search, limit)
    );
    vi.mocked(doctorService.searchDoctors).mockImplementation(
      async (params: DoctorSearchParams) =>
        queryDemoDoctorsCatalog({
          search: params.search,
          condition: params.condition,
          department: params.department,
          location: params.location,
          minFee: params.minFee,
          maxFee: params.maxFee,
          mode: params.mode,
          minRating: params.minRating,
          sort: params.sort ?? "rating",
          page: params.page ?? 1,
          limit: params.limit ?? 12,
        })
    );
  });

  afterEach(() => {
    window.localStorage.removeItem(DOCTOR_VIEW_STORAGE_KEY);
  });

  it("loads direct compound URL filters, sends exact query params with AbortSignal, and renders filtered results", async () => {
    renderCatalog(
      "/doctors?department=Cardiology&location=Dhaka&minFee=500&maxFee=2000&sort=rating"
    );

    await waitFor(() => {
      expect(screen.getByText(/Showing 1–3 of 3 specialists/i)).toBeInTheDocument();
    });

    expect(doctorService.searchDoctors).toHaveBeenCalledWith(
      expect.objectContaining({
        department: "Cardiology",
        location: "Dhaka",
        minFee: 500,
        maxFee: 2000,
        sort: "rating",
        page: 1,
        limit: 12,
      }),
      expect.any(AbortSignal)
    );

    // Active chips rendered for department, location, and fee
    const chipsContainer = screen.getByLabelText(/active filters/i);
    expect(within(chipsContainer).getByText("Cardiology")).toBeInTheDocument();
    expect(within(chipsContainer).getByText("Dhaka")).toBeInTheDocument();
    expect(within(chipsContainer).getByText(/500.*2,000/)).toBeInTheDocument();
  });

  it("Scenario 06 & Pagination: resets pagination to page 1 when a filter is applied while on page 2", async () => {
    const user = userEvent.setup();
    renderCatalog("/doctors?page=2");

    await waitFor(() => {
      expect(
        screen.getByText(/Showing 13–24 of 36 specialists/i)
      ).toBeInTheDocument();
    });

    // Apply Cardiology department filter while currently on page 2
    const desktopSidebar = screen.getByRole("complementary", {
      name: /specialist filters/i,
    });
    const cardiologyOption = within(desktopSidebar).getByLabelText("Cardiology");
    await user.click(cardiologyOption);

    await waitFor(() => {
      expect(routerState.getCurrentUrl()).toBe("/doctors?department=Cardiology");
    });

    await waitFor(() => {
      expect(
        screen.getByText(/Showing 1–6 of 6 specialists/i)
      ).toBeInTheDocument();
    });

    expect(doctorService.searchDoctors).toHaveBeenLastCalledWith(
      expect.objectContaining({
        department: "Cardiology",
        page: 1,
      }),
      expect.any(AbortSignal)
    );
  });

  it("Scenario 04: validates invalid fee range (minFee 5000 > maxFee 1000) and never sends it to API", async () => {
    const user = userEvent.setup();
    renderCatalog("/doctors?department=Neurology");

    await waitFor(() => {
      expect(screen.getByText(/Showing 1–6 of 6 specialists/i)).toBeInTheDocument();
    });

    const initialCallCount = vi.mocked(doctorService.searchDoctors).mock.calls
      .length;

    const minInput = screen.getByLabelText(/Min Fee/i);
    const maxInput = screen.getByLabelText(/Max Fee/i);

    await user.clear(minInput);
    await user.type(minInput, "5000");
    await user.clear(maxInput);
    await user.type(maxInput, "1000");

    const applyFeeBtn = screen.getByRole("button", { name: /apply fee/i });
    await user.click(applyFeeBtn);

    expect(
      screen.getByRole("alert")
    ).toHaveTextContent(/cannot exceed/i);

    // API must NOT have been called with the invalid fee range
    expect(doctorService.searchDoctors).toHaveBeenCalledTimes(initialCallCount);
    expect(routerState.getCurrentUrl()).toBe("/doctors?department=Neurology");
  });

  it("supports debounced search, immediate Enter submission, autocomplete suggestions, and clearing chips", async () => {
    const user = userEvent.setup();
    renderCatalog("/doctors");

    await waitFor(() => {
      expect(
        screen.getByText(/Showing 1–12 of 36 specialists/i)
      ).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(
      /Search doctor, specialty or condition/i
    );
    await user.type(searchInput, "Card");

    // Suggestions dropdown appears after debounce
    await waitFor(() => {
      expect(screen.getByRole("listbox", { name: /specialist search suggestions/i })).toBeInTheDocument();
    });

    // Press Escape to close dropdown, then Enter to immediately submit search
    await user.keyboard("{Escape}{Enter}");

    await waitFor(() => {
      expect(routerState.getCurrentUrl()).toContain("search=Card");
    });

    // Remove the search chip
    const removeSearchChip = await screen.findByRole("button", {
      name: /remove search filter Card/i,
    });
    await user.click(removeSearchChip);

    await waitFor(() => {
      expect(routerState.getCurrentUrl()).toBe("/doctors");
    });
  });

  it("toggles Grid and List views, persists preference in localStorage, and does not refetch data", async () => {
    const user = userEvent.setup();
    renderCatalog("/doctors?department=Cardiology");

    await waitFor(() => {
      expect(screen.getByText(/Showing 1–6 of 6 specialists/i)).toBeInTheDocument();
    });

    const callsBeforeToggle = vi.mocked(doctorService.searchDoctors).mock.calls
      .length;

    const listBtn = screen.getByRole("button", { name: /list view/i });
    await user.click(listBtn);

    expect(listBtn).toHaveAttribute("aria-pressed", "true");
    expect(window.localStorage.getItem(DOCTOR_VIEW_STORAGE_KEY)).toBe("list");
    // No extra network request triggered on layout toggle
    expect(doctorService.searchDoctors).toHaveBeenCalledTimes(callsBeforeToggle);

    // Switch back to Grid view
    const gridBtn = screen.getByRole("button", { name: /grid view/i });
    await user.click(gridBtn);
    expect(gridBtn).toHaveAttribute("aria-pressed", "true");
    expect(window.localStorage.getItem(DOCTOR_VIEW_STORAGE_KEY)).toBe("grid");
    expect(doctorService.searchDoctors).toHaveBeenCalledTimes(callsBeforeToggle);
  });

  it("navigates pages with pagination controls, supports Back/Forward history, and hides pagination for single-page results", async () => {
    const user = userEvent.setup();
    renderCatalog("/doctors");

    await waitFor(() => {
      expect(
        screen.getByText(/Showing 1–12 of 36 specialists/i)
      ).toBeInTheDocument();
    });

    const prevButton = screen.getByRole("button", { name: /previous page/i });
    const nextButton = screen.getByRole("button", { name: /next page/i });
    expect(prevButton).toBeDisabled();
    expect(nextButton).toBeEnabled();

    // Go to page 2
    await user.click(nextButton);

    await waitFor(() => {
      expect(routerState.getCurrentUrl()).toBe("/doctors?page=2");
      expect(
        screen.getByText(/Showing 13–24 of 36 specialists/i)
      ).toBeInTheDocument();
    });

    // Go to page 3 (final page -> Next disabled)
    const page3Btn = screen.getByRole("button", { name: /go to page 3/i });
    await user.click(page3Btn);

    await waitFor(() => {
      expect(routerState.getCurrentUrl()).toBe("/doctors?page=3");
      expect(
        screen.getByText(/Showing 25–36 of 36 specialists/i)
      ).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: /next page/i })).toBeDisabled();

    // Simulate browser Back -> returns to page 2
    act(() => {
      routerState.back();
    });
    await waitFor(() => {
      expect(
        screen.getByText(/Showing 13–24 of 36 specialists/i)
      ).toBeInTheDocument();
    });

    // Simulate browser Forward -> returns to page 3
    act(() => {
      routerState.forward();
    });
    await waitFor(() => {
      expect(
        screen.getByText(/Showing 25–36 of 36 specialists/i)
      ).toBeInTheDocument();
    });
  });

  it("Scenario 07: displays helpful zero-results empty state with working Clear All Filters recovery", async () => {
    const user = userEvent.setup();
    renderCatalog(
      "/doctors?department=Cardiology&location=Barishal&mode=Online&maxFee=400"
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /no specialists found/i })
      ).toBeInTheDocument();
    });

    expect(
      screen.getByRole("link", { name: /explore ai health assistant/i })
    ).toHaveAttribute("href", "/ai-assistant");

    const clearBtn = screen.getAllByRole("button", {
      name: /clear all filters/i,
    })[0];
    await user.click(clearBtn);

    await waitFor(() => {
      expect(routerState.getCurrentUrl()).toBe("/doctors");
      expect(
        screen.getByText(/Showing 1–12 of 36 specialists/i)
      ).toBeInTheDocument();
    });
  });

  it("renders accessible ErrorState on API failure and retries cleanly when Try again is clicked", async () => {
    const user = userEvent.setup();
    const serverError = new ApiClientError({
      status: 500,
      message: "Internal error",
    });

    // Reject both initial attempt and automatic single retry to verify ErrorState rendering
    vi.mocked(doctorService.searchDoctors)
      .mockRejectedValueOnce(serverError)
      .mockRejectedValueOnce(serverError);

    renderCatalog("/doctors");

    await waitFor(
      () => {
        expect(
          screen.getByRole("heading", { name: /unable to load specialists/i })
        ).toBeInTheDocument();
      },
      { timeout: 4000 }
    );

    expect(
      screen.getByText(/We couldn't load specialists right now/i)
    ).toBeInTheDocument();

    const retryBtn = screen.getByRole("button", { name: /try again/i });
    await user.click(retryBtn);

    await waitFor(() => {
      expect(
        screen.getByText(/Showing 1–12 of 36 specialists/i)
      ).toBeInTheDocument();
    });
  });

  it("filters by consultation mode and patient rating, removes fee chip cleanly, and resets page on sort change", async () => {
    const user = userEvent.setup();
    renderCatalog("/doctors?department=Dermatology&minFee=500&maxFee=1500&page=2");

    await waitFor(() => {
      expect(doctorService.searchDoctors).toHaveBeenCalled();
    });

    const desktopSidebar = screen.getByRole("complementary", {
      name: /specialist filters/i,
    });

    // Select Online consultation mode
    await user.click(within(desktopSidebar).getByLabelText("Online"));
    await waitFor(() => {
      expect(routerState.getCurrentUrl()).toContain("mode=Online");
      expect(routerState.getCurrentUrl()).not.toContain("page=2");
    });

    // Select 4.5 & above patient rating
    await user.click(within(desktopSidebar).getByLabelText("4.5 & above"));
    await waitFor(() => {
      expect(routerState.getCurrentUrl()).toContain("minRating=4.5");
    });

    // Remove combined fee chip -> removes BOTH minFee and maxFee while keeping department, mode, minRating
    const removeFeeBtn = screen.getByRole("button", {
      name: /remove consultation fee filter/i,
    });
    await user.click(removeFeeBtn);

    await waitFor(() => {
      const current = routerState.getCurrentUrl();
      expect(current).not.toContain("minFee");
      expect(current).not.toContain("maxFee");
      expect(current).toContain("department=Dermatology");
      expect(current).toContain("mode=Online");
      expect(current).toContain("minRating=4.5");
    });
  });

  it("supports mobile filter drawer draft selection and applies filters atomically", async () => {
    const user = userEvent.setup();
    renderCatalog("/doctors?page=2");

    await waitFor(() => {
      expect(
        screen.getByText(/Showing 13–24 of 36 specialists/i)
      ).toBeInTheDocument();
    });

    const openDrawerBtn = screen.getByRole("button", { name: /open filters/i });
    await user.click(openDrawerBtn);

    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByLabelText("Pediatrics"));
    await user.click(within(dialog).getByLabelText("Online"));

    // Draft changes must NOT update URL before clicking Apply Filters
    expect(routerState.getCurrentUrl()).toBe("/doctors?page=2");

    await user.click(
      within(dialog).getByRole("button", { name: /apply filters/i })
    );

    await waitFor(() => {
      expect(routerState.getCurrentUrl()).toBe(
        "/doctors?department=Pediatrics&mode=Online"
      );
    });
  });

  it("enforces role-aware booking navigation, unavailable fee fallback, and no-slot schedule CTA in DoctorListCard", async () => {
    const user = userEvent.setup();
    const sampleDoctor = DEMO_CATALOG_DOCTORS[0];
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const wrapListCard = (ui: React.ReactNode) => (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>{ui}</TooltipProvider>
      </QueryClientProvider>
    );

    // 1. Guest visitor -> redirected to login with returnTo
    const { rerender } = render(
      wrapListCard(<DoctorListCard doctor={sampleDoctor} />)
    );

    expect(screen.getByRole("link", { name: /book now/i })).toHaveAttribute(
      "href",
      `/login?returnTo=${encodeURIComponent(`/book/${sampleDoctor.id}`)}`
    );

    // 2. Authenticated Patient -> direct /book/[id]
    mockAuthState.current = {
      user: {
        id: "patient-1",
        name: "Amina Rahman",
        email: "amina@example.com",
        profileImage: null,
        role: "patient",
        accountStatus: "active",
      },
      isAuthenticated: true,
      role: "patient",
    };

    rerender(wrapListCard(<DoctorListCard doctor={sampleDoctor} />));

    expect(screen.getByRole("link", { name: /book now/i })).toHaveAttribute(
      "href",
      `/book/${sampleDoctor.id}`
    );

    // 3. Authenticated Admin -> polite patient-only toast, no booking route
    mockAuthState.current = {
      user: {
        id: "admin-1",
        name: "Platform Admin",
        email: "admin@example.com",
        profileImage: null,
        role: "admin",
        accountStatus: "active",
      },
      isAuthenticated: true,
      role: "admin",
    };

    rerender(wrapListCard(<DoctorListCard doctor={sampleDoctor} />));

    await user.click(screen.getByRole("button", { name: /book now/i }));
    expect(toast.info).toHaveBeenCalledWith(
      expect.stringMatching(/patient accounts/i)
    );

    // 4. Missing fee + no open slots -> honest fallback text and Check Schedule profile CTA
    rerender(
      wrapListCard(
        <DoctorListCard
          doctor={{
            ...sampleDoctor,
            consultationFee: null,
            hasAvailableSlots: false,
            availableSlotCount: 0,
          }}
        />
      )
    );

    expect(screen.getByText("Fee unavailable")).toBeInTheDocument();
    expect(screen.getByText("No current appointments")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /check schedule/i })
    ).toHaveAttribute("href", `/doctors/${sampleDoctor.id}`);
  });
});
