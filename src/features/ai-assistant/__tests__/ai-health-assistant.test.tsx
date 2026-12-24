import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import { AIHealthAssistant } from "@/features/ai-assistant/components/ai-health-assistant";
import { aiService } from "@/features/ai-assistant/services/ai.service";
import type { AIChatResponseData } from "@/features/ai-assistant/types/ai-chat.types";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";
import { ApiClientError } from "@/lib/api";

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

vi.mock("@/features/ai-assistant/services/ai.service", async () => {
  const actual = await vi.importActual<
    typeof import("@/features/ai-assistant/services/ai.service")
  >("@/features/ai-assistant/services/ai.service");
  return {
    ...actual,
    aiService: {
      sendChatMessage: vi.fn(),
    },
  };
});

const PATIENT_A: AuthUser = {
  id: "patient-ai-1",
  name: "Ayesha Siddiqua",
  email: "ayesha@patient.test",
  role: "patient",
  profileImage: null,
  accountStatus: "active",
};

const PATIENT_B: AuthUser = {
  id: "patient-ai-2",
  name: "Tanvir Ahmed",
  email: "tanvir@patient.test",
  role: "patient",
  profileImage: null,
  accountStatus: "active",
};

const MOCK_SUCCESS_RESPONSE: AIChatResponseData = {
  conversationId: "conv-ai-101",
  messageId: "msg-ai-101",
  reply:
    "Recurring headaches should be evaluated by a physician.\n\n### Helpful points\n- Track **how often** episodes occur\n- Note visual or sleep triggers\n\nSafe check: <script>alert('xss')</script>",
  urgency: "prompt",
  recommendedDepartment: {
    id: "dept-neurology",
    name: "Neurology",
    slug: "neurology",
    icon: "brain",
    reason: "Neurologists evaluate persistent migraines and nerve concerns.",
  },
  recommendedDoctors: [
    {
      id: "doc-neuro-1",
      fullName: "Dr. Tariqul Islam",
      professionalTitle: "Consultant Neurologist",
      profileImage: null,
      department: { id: "dept-neurology", name: "Neurology", slug: "neurology" },
      experience: 11,
      clinic: { id: "c-neuro", name: "Dhaka Neuro Center", city: "Dhaka" },
      consultationFee: 1400,
      consultationModes: ["In-Person", "Online"],
      averageRating: 4.8,
      totalReviews: 94,
      isVerified: true,
      hasAvailableSlots: true,
    },
  ],
  followUpQuestions: ["What should I prepare before my neurology visit?"],
  disclaimer: "Informational guidance only — not a medical diagnosis.",
  createdAt: "2026-12-25T02:00:00.000Z",
};

function renderAssistant() {
  const rendered = render(
    <TooltipProvider>
      <AIHealthAssistant />
    </TooltipProvider>
  );
  return {
    ...rendered,
    rerenderAssistant: () =>
      rendered.rerender(
        <TooltipProvider>
          <AIHealthAssistant />
        </TooltipProvider>
      ),
  };
}

describe("AIHealthAssistant Interactive Workflows & Safety Controls", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(aiService.sendChatMessage).mockReset();
    window.localStorage.clear();
    mockAuthState.current = {
      user: PATIENT_A,
      status: "authenticated",
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
      refetchUser: vi.fn(),
    };
  });

  it("displays introduction, medical disclaimer, and safe login redirect URL for guests", () => {
    mockAuthState.current = {
      user: null,
      status: "unauthenticated",
      isAuthenticated: false,
      isLoading: false,
      role: null,
    };

    renderAssistant();

    expect(
      screen.getByRole("link", { name: /login to start chatting/i })
    ).toHaveAttribute("href", "/login?returnTo=%2Fai-assistant");
    expect(
      screen.getByText(/cannot diagnose medical conditions/i)
    ).toBeInTheDocument();
    expect(aiService.sendChatMessage).not.toHaveBeenCalled();
  });

  it("restricts interactive chat for doctor and admin accounts without sending requests", () => {
    mockAuthState.current = {
      user: { ...PATIENT_A, role: "operator" },
      status: "authenticated",
      isAuthenticated: true,
      isLoading: false,
      role: "operator",
    };

    renderAssistant();

    expect(
      screen.getByText(/patient account required for chat/i)
    ).toBeInTheDocument();
    expect(aiService.sendChatMessage).not.toHaveBeenCalled();
  });

  it("populates starter into composer without auto-sending, blocks IME/empty submit, renders recommendations/links safely, and copies response", async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    vi.mocked(aiService.sendChatMessage).mockResolvedValueOnce(
      MOCK_SUCCESS_RESPONSE
    );

    renderAssistant();

    expect(screen.getByText(/Hello, Ayesha!/i)).toBeInTheDocument();

    // Open safety Learn more dialog
    await user.click(screen.getAllByRole("button", { name: /learn more/i })[0]);
    expect(
      await screen.findByText(/About CareSync AI Health Guidance/i)
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/National Emergency Service: 999/i).length
    ).toBeGreaterThanOrEqual(1);
    await user.click(screen.getByRole("button", { name: /got it/i }));

    // Clicking starter populates composer without auto-sending
    await user.click(
      screen.getAllByRole("button", { name: /frequent headaches/i })[0]
    );
    const input = screen.getByPlaceholderText(/describe your health concern/i);
    expect(input).toHaveValue(
      "I have been experiencing frequent headaches. What information should I discuss with a healthcare professional?"
    );
    expect(aiService.sendChatMessage).not.toHaveBeenCalled();

    // IME composition Enter must NOT submit
    fireEvent.compositionStart(input);
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });
    expect(aiService.sendChatMessage).not.toHaveBeenCalled();
    fireEvent.compositionEnd(input);

    // Send via button
    await user.click(screen.getByRole("button", { name: /send message/i }));

    await waitFor(() => {
      expect(aiService.sendChatMessage).toHaveBeenCalledTimes(1);
    });

    // Safe rendering displays escaped text and structured specialist links
    expect(
      await screen.findByText(/<script>alert\('xss'\)<\/script>/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /explore specialists/i })
    ).toHaveAttribute("href", "/doctors?department=Neurology");
    expect(
      screen.getByRole("link", { name: /view profile/i })
    ).toHaveAttribute("href", "/doctors/doc-neuro-1");
    expect(screen.getByRole("link", { name: /^book$/i })).toHaveAttribute(
      "href",
      "/book/doc-neuro-1"
    );

    // Copy response works cleanly
    await user.click(screen.getByRole("button", { name: /copy response/i }));
    expect(writeTextMock).toHaveBeenCalledWith(MOCK_SUCCESS_RESPONSE.reply);

    // Follow-up chip populates composer without auto-sending
    await user.click(
      screen.getByRole("button", {
        name: /what should i prepare before my neurology visit\?/i,
      })
    );
    expect(input).toHaveValue(
      "What should I prepare before my neurology visit?"
    );
    expect(aiService.sendChatMessage).toHaveBeenCalledTimes(1);
    expect(window.localStorage.length).toBe(0);
  });

  it("renders high-contrast EmergencyGuidanceCard without booking cards, supports Retry without duplicating patient bubble, and isolates Cancel/New Chat", async () => {
    const user = userEvent.setup();

    vi.mocked(aiService.sendChatMessage)
      .mockRejectedValueOnce(
        new ApiClientError({ status: 503, message: "AI service busy" })
      )
      .mockResolvedValueOnce({
        conversationId: "conv-emg",
        messageId: "msg-emg",
        reply: "Please contact emergency services immediately.",
        urgency: "emergency",
        safetyGuidance:
          "Immediate medical attention is required for acute chest pain.",
        recommendedDepartment: {
          id: "dept-cardio",
          name: "Cardiology",
          slug: "cardiology",
          reason: "Should be suppressed on emergency",
        },
        recommendedDoctors: [],
        followUpQuestions: [],
        createdAt: "2026-12-25T02:05:00.000Z",
      })
      .mockImplementationOnce(
        (_payload, signal) =>
          new Promise((_resolve, reject) => {
            signal?.addEventListener("abort", () => {
              reject(new DOMException("Aborted", "AbortError"));
            });
          })
      );

    renderAssistant();

    const input = screen.getByPlaceholderText(/describe your health concern/i);
    await user.type(input, "I have severe chest pressure and breathlessness");
    await user.click(screen.getByRole("button", { name: /send message/i }));

    // Failure keeps the 1 original patient bubble and provides Retry
    expect(
      await screen.findByText(/guidance service is currently unavailable/i)
    ).toBeInTheDocument();
    expect(
      screen.getAllByText("I have severe chest pressure and breathlessness")
    ).toHaveLength(1);

    // Retry sends without duplicating patient message
    await user.click(screen.getByRole("button", { name: /^retry$/i }));

    expect(
      await screen.findByText(/Seek Immediate Emergency Care/i)
    ).toBeInTheDocument();
    expect(
      screen.getAllByText("I have severe chest pressure and breathlessness")
    ).toHaveLength(1);
    expect(
      screen.queryByRole("link", { name: /explore specialists/i })
    ).not.toBeInTheDocument();

    // Pending slow request + New Chat confirmation cancels in-flight call & wipes history
    await user.type(input, "Pending slow question");
    await user.click(screen.getByRole("button", { name: /send message/i }));
    expect(
      await screen.findByText(/CareSync AI is preparing a response/i)
    ).toBeInTheDocument();

    // Confirm New Chat dialog clears conversation and restores Welcome Screen
    await user.click(
      screen.getByRole("button", { name: /start new conversation/i })
    );
    await user.click(
      await screen.findByRole("button", { name: /start new chat/i })
    );

    expect(await screen.findByText(/Hello, Ayesha!/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/Seek Immediate Emergency Care/i)
    ).not.toBeInTheDocument();
  });

  it("clears private conversation memory immediately when the authenticated patient account changes", async () => {
    const user = userEvent.setup();
    vi.mocked(aiService.sendChatMessage).mockResolvedValueOnce(
      MOCK_SUCCESS_RESPONSE
    );

    const { rerenderAssistant } = renderAssistant();

    const input = screen.getByPlaceholderText(/describe your health concern/i);
    await user.type(input, "Private patient symptom question");
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(
      await screen.findByText(/Recurring headaches should be evaluated/i)
    ).toBeInTheDocument();

    // Switch authenticated patient account -> React key={user.id} wipes all state cleanly
    mockAuthState.current = {
      user: PATIENT_B,
      status: "authenticated",
      isAuthenticated: true,
      isLoading: false,
      role: "patient",
      refetchUser: vi.fn(),
    };

    rerenderAssistant();

    expect(screen.getByText(/Hello, Tanvir!/i)).toBeInTheDocument();
    expect(
      screen.queryByText("Private patient symptom question")
    ).not.toBeInTheDocument();
  });
});
