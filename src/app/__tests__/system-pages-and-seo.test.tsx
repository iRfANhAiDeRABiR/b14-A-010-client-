import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import NotFound from "@/app/not-found";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { Footer } from "@/components/layout/footer";
import { TooltipProvider } from "@/components/ui/tooltip";
import { UnauthorizedAccess } from "@/features/auth/components/unauthorized-access";
import type { AuthenticationState, AuthUser } from "@/features/auth/types/auth.types";

const mockBack = vi.fn();
const mockPush = vi.fn();

const mockAuthState = vi.hoisted<{ current: Partial<AuthenticationState> }>(
  () => ({
    current: {
      user: null,
      status: "unauthenticated",
      isAuthenticated: false,
      isLoading: false,
      role: null,
    },
  })
);

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    back: mockBack,
    push: mockPush,
    replace: vi.fn(),
  }),
  usePathname: () => "/",
}));

vi.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: () => mockAuthState.current,
}));

function makeUser(role: AuthUser["role"]): AuthUser {
  return {
    id: `u-${role}`,
    name: `CareSync ${role}`,
    email: `${role}@example.com`,
    role,
    profileImage: null,
    accountStatus: "active",
  };
}

describe("System Pages (404 & Unauthorized), Footer Social Controls & SEO", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.current = {
      user: null,
      status: "unauthenticated",
      isAuthenticated: false,
      isLoading: false,
      role: null,
    };
  });

  it("renders custom 404 page with Back to Home, Find Specialists, and Go Back fallback navigation", async () => {
    const user = userEvent.setup();
    render(<NotFound />);

    expect(screen.getByText("404")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: /page not found/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /back to home/i })
    ).toHaveAttribute("href", "/");
    expect(
      screen.getByRole("link", { name: /find specialists/i })
    ).toHaveAttribute("href", "/doctors");

    await user.click(screen.getByRole("button", { name: /go back/i }));
    expect(mockBack.mock.calls.length + mockPush.mock.calls.length).toBeGreaterThanOrEqual(1);
  });

  it("renders role-aware UnauthorizedAccess without exposing restricted controls or redirect loops", () => {
    const { rerender } = render(<UnauthorizedAccess />);

    expect(
      screen.getByRole("heading", { level: 1, name: /access restricted/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/don't have permission to access this page/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^login$/i })).toHaveAttribute(
      "href",
      "/login"
    );
    expect(
      screen.getByRole("link", { name: /back to home/i })
    ).toHaveAttribute("href", "/");

    for (const [role, expectedHref] of [
      ["patient", "/dashboard/patient"],
      ["operator", "/dashboard/operator"],
      ["admin", "/dashboard/admin"],
    ] as const) {
      mockAuthState.current = {
        user: makeUser(role),
        status: "authenticated",
        isAuthenticated: true,
        isLoading: false,
        role,
      };
      rerender(<UnauthorizedAccess />);
      expect(
        screen.getByRole("link", { name: /return to my dashboard/i })
      ).toHaveAttribute("href", expectedHref);
    }
  });

  it("renders Footer without dead social buttons or coming-soon placeholders", () => {
    render(
      <TooltipProvider>
        <Footer />
      </TooltipProvider>
    );

    expect(
      screen.queryByText(/coming soon/i)
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText(/CareSync on X/i)).toBeInTheDocument();
    expect(
      screen.getByRole("note", { name: /healthcare disclaimer/i })
    ).toBeInTheDocument();
  });

  it("generates public sitemap URLs and disallows private dashboard, booking, and payment callback routes in robots.txt", () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls.some((u) => u.endsWith("/doctors"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/clinics"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/ai-assistant"))).toBe(true);
    expect(urls.some((u) => u.includes("/dashboard"))).toBe(false);
    expect(urls.some((u) => u.includes("/checkout"))).toBe(false);

    const robotsConfig = robots();
    const primaryRule = Array.isArray(robotsConfig.rules)
      ? robotsConfig.rules[0]
      : robotsConfig.rules;
    const disallow = Array.isArray(primaryRule.disallow)
      ? primaryRule.disallow
      : [primaryRule.disallow];

    expect(disallow).toContain("/dashboard");
    expect(disallow).toContain("/checkout");
    expect(disallow).toContain("/success");
    expect(disallow).toContain("/fail");
    expect(disallow).toContain("/cancel");
    expect(disallow).toContain("/api");
  });
});
