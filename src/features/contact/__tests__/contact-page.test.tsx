import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AuthenticationState } from "@/features/auth/types/auth.types";
import { DEMO_CLINICS, queryDemoClinics } from "@/features/clinics/fixtures/demo-clinics";
import { clinicService } from "@/features/clinics/services/clinic.service";
import { ContactFaq } from "@/features/contact/components/contact-faq";
import { ContactForm } from "@/features/contact/components/contact-form";
import { ContactMap } from "@/features/contact/components/contact-map";
import { ContactSupportInfo } from "@/features/contact/components/contact-support-info";
import { EmergencyBanner } from "@/features/contact/components/emergency-banner";
import { TicketReference } from "@/features/contact/components/ticket-reference";
import { contactService } from "@/features/contact/services/contact.service";
import { ApiClientError } from "@/lib/api";

const mockSearchString = vi.hoisted(() => ({ current: "" }));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(mockSearchString.current),
}));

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

// Mock dynamic browser-only Leaflet canvas cleanly inside jsdom tests
vi.mock("@/features/contact/components/contact-map-client", () => ({
  ContactMapClient: ({
    markers,
  }: {
    markers: Array<{ id: string; name: string }>;
  }) => (
    <div data-testid="mock-leaflet-map">
      Loaded {markers.length} map markers
    </div>
  ),
}));

vi.mock("@/features/contact/services/contact.service", () => ({
  contactService: {
    submitTicket: vi.fn(),
  },
}));

vi.mock("@/features/clinics/services/clinic.service", () => ({
  clinicService: {
    getClinics: vi.fn(),
  },
}));

function renderWithQuery(ui: React.ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
  );
}

describe("ContactForm, Ticket Confirmation, Auth Prefill, Map & FAQs", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockSearchString.current = "";
    mockAuthState.current = {
      user: null,
      isAuthenticated: false,
      isLoading: false,
      role: null,
    };
    vi.mocked(clinicService.getClinics).mockResolvedValue(
      queryDemoClinics({ page: 1, limit: 12 })
    );
  });

  it("Journey 01 & 03: preselects ?subject=payment, submits guest ticket once, displays backend ticket reference, copies to clipboard, and resets on Send Another Message", async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    mockSearchString.current = "subject=payment";

    let resolveSubmit!: (val: {
      ticketId: string;
      status: "Open";
      createdAt: string;
    }) => void;
    vi.mocked(contactService.submitTicket).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveSubmit = resolve;
        })
    );

    renderWithQuery(<ContactForm />);

    await user.type(screen.getByLabelText(/Full Name/i), "Tariqul Islam");
    await user.type(
      screen.getByLabelText(/Email Address/i),
      "tariq@example.com"
    );
    await user.type(
      screen.getByLabelText(/Message/i),
      "My consultation payment confirmation has not updated yet."
    );

    const submitBtn = screen.getByRole("button", {
      name: /submit support ticket/i,
    });

    // Trigger rapid double click -> only ONE backend request issued
    await user.click(submitBtn);
    await user.click(submitBtn);
    expect(contactService.submitTicket).toHaveBeenCalledTimes(1);
    expect(contactService.submitTicket).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Tariqul Islam",
        email: "tariq@example.com",
        subject: "Payment and Billing",
        message: "My consultation payment confirmation has not updated yet.",
        idempotencyKey: expect.any(String),
      })
    );

    resolveSubmit({
      ticketId: "CS-2026-99412",
      status: "Open",
      createdAt: "2026-12-24T16:30:00.000Z",
    });

    expect(
      await screen.findByRole("heading", { name: /message received/i })
    ).toBeInTheDocument();
    expect(screen.getByText("CS-2026-99412")).toBeInTheDocument();
    expect(screen.getByText(/Status: Open/i)).toBeInTheDocument();

    // Copy ticket reference
    const copyBtn = screen.getByRole("button", {
      name: /copy ticket reference CS-2026-99412/i,
    });
    await user.click(copyBtn);
    expect(writeTextMock).toHaveBeenCalledWith("CS-2026-99412");
    expect(toast.success).toHaveBeenCalledWith(
      "Ticket reference copied.",
      expect.anything()
    );

    // Send Another Message resets back to form
    await user.click(
      screen.getByRole("button", { name: /send another message/i })
    );
    expect(
      screen.getByRole("heading", { name: /send us a message/i })
    ).toBeInTheDocument();
  });

  it("Journey 02: prefills name and email on delayed authentication without overwriting manually edited fields", async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    // Initially guest/loading; user edits Full Name manually before auth resolves
    const { rerender } = render(
      <QueryClientProvider client={queryClient}>
        <ContactForm />
      </QueryClientProvider>
    );

    const nameInput = screen.getByLabelText(/Full Name/i) as HTMLInputElement;
    const emailInput = screen.getByLabelText(/Email Address/i) as HTMLInputElement;

    await user.type(nameInput, "Custom Edited Name");

    // Auth resolves asynchronously as authenticated patient
    mockAuthState.current = {
      user: {
        id: "pat-1",
        name: "Amina Rahman",
        email: "amina@example.com",
        profileImage: null,
        role: "patient",
        accountStatus: "active",
      },
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };

    rerender(
      <QueryClientProvider client={queryClient}>
        <ContactForm />
      </QueryClientProvider>
    );

    await waitFor(() => {
      // Untouched email gets prefilled automatically
      expect(emailInput.value).toBe("amina@example.com");
    });
    // Manually edited name is strictly preserved
    expect(nameInput.value).toBe("Custom Edited Name");
  });

  it("Journey 04: preserves form values and shows user-friendly error without false success when submission fails (429 / 500)", async () => {
    const user = userEvent.setup();
    mockSearchString.current = "subject=appointment";

    vi.mocked(contactService.submitTicket).mockRejectedValueOnce(
      new ApiClientError({
        status: 429,
        message: "Rate limited",
      })
    );

    renderWithQuery(<ContactForm />);

    const nameInput = screen.getByLabelText(/Full Name/i) as HTMLInputElement;
    const emailInput = screen.getByLabelText(/Email Address/i) as HTMLInputElement;
    const messageInput = screen.getByLabelText(/Message/i) as HTMLTextAreaElement;

    await user.type(nameInput, "Sadia Islam");
    await user.type(emailInput, "sadia@example.com");
    await user.type(messageInput, "Please help me check my booking slot.");

    await user.click(
      screen.getByRole("button", { name: /submit support ticket/i })
    );

    expect(
      await screen.findByText(/Too many requests have been submitted/i)
    ).toBeInTheDocument();

    // No false confirmation shown; entered form values preserved cleanly
    expect(
      screen.queryByRole("heading", { name: /message received/i })
    ).not.toBeInTheDocument();
    expect(nameInput.value).toBe("Sadia Islam");
    expect(emailInput.value).toBe("sadia@example.com");
    expect(messageInput.value).toBe("Please help me check my booking slot.");
    expect(
      screen.getByRole("button", { name: /submit support ticket/i })
    ).toBeEnabled();
  });

  it("handles clipboard permission failure gracefully without showing false copy success", async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: vi.fn().mockRejectedValue(new Error("Permission denied")),
      },
    });

    render(<TicketReference ticketId="CS-TEST-555" />);

    await user.click(
      screen.getByRole("button", { name: /copy ticket reference CS-TEST-555/i })
    );

    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith(
      expect.stringMatching(/select and copy/i),
      expect.anything()
    );
    expect(screen.getByText("CS-TEST-555")).toBeInTheDocument();
  });

  it("Journey 05: renders verified emergency helplines, role-aware sidebar links, interactive map with valid clinics & directions, and accessible FAQs", async () => {
    const user = userEvent.setup();

    mockAuthState.current = {
      user: {
        id: "pat-2",
        name: "Patient Two",
        email: "pat2@example.com",
        profileImage: null,
        role: "patient",
        accountStatus: "active",
      },
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
    };

    renderWithQuery(
      <>
        <EmergencyBanner />
        <ContactSupportInfo />
        <ContactMap />
        <ContactFaq />
      </>
    );

    // Verified official Bangladesh emergency links (999 & 16263)
    expect(
      screen.getByRole("link", { name: /Call National Emergency Service at 999/i })
    ).toHaveAttribute("href", "tel:999");
    expect(
      screen.getByRole("link", { name: /Call Shastho Batayon.*16263/i })
    ).toHaveAttribute("href", "tel:16263");

    // Patient role shortcuts in support sidebar
    expect(
      screen.getByRole("link", { name: /my appointments/i })
    ).toHaveAttribute("href", "/dashboard/patient/appointments");
    expect(
      screen.getByRole("link", { name: /saved specialists/i })
    ).toHaveAttribute("href", "/dashboard/patient/saved");

    // Interactive map loads valid clinic markers & directions link
    expect(
      await screen.findByText(DEMO_CLINICS[0].name)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: new RegExp(`Get directions to ${DEMO_CLINICS[0].name}`, "i"),
      })
    ).toHaveAttribute(
      "href",
      expect.stringContaining("https://www.google.com/maps/dir/?api=1&destination=")
    );

    // FAQ accordion opens & closes cleanly
    const faqTrigger = screen.getByRole("button", {
      name: /Can I use the contact form for a medical emergency/i,
    });
    await user.click(faqTrigger);
    expect(
      screen.getByText(/dial 999 immediately/i)
    ).toBeVisible();
  });
});
