import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import AboutPage from "@/app/(public)/about/page";
import HowItWorksPage from "@/app/(public)/how-it-works/page";

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} />
  ),
}));

vi.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    role: null,
  }),
}));

describe("Dedicated Public Pages (/about and /how-it-works)", () => {
  it("renders complete About Us page with single H1, mission, vision, advisory team, partners, clinical standards, and CTA links", () => {
    render(<AboutPage />);

    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent(/making specialist care easier to access/i);

    expect(screen.getByText("Our Mission")).toBeInTheDocument();
    expect(screen.getByText("Our Vision")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Healthcare Advisory Team" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Partner Medical Centers" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Core Clinical Standards" })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: /explore clinics & departments/i })
    ).toHaveAttribute("href", "/clinics");
    expect(
      screen.getByRole("link", { name: /^find specialists$/i })
    ).toHaveAttribute("href", "/doctors");
    expect(
      screen.getByRole("link", { name: /contact us/i })
    ).toHaveAttribute("href", "/contact");
  });

  it("renders How It Works page with single H1, 4 booking steps, consultation comparison, status badges, and interactive FAQ accordion", async () => {
    const user = userEvent.setup();
    render(<HowItWorksPage />);

    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent(/healthcare made simple/i);

    expect(screen.getByText("Find Doctor")).toBeInTheDocument();
    expect(screen.getByText("Pick Slot")).toBeInTheDocument();
    expect(screen.getByText("Instant Payment")).toBeInTheDocument();
    expect(screen.getByText("Get Consultation")).toBeInTheDocument();
    expect(screen.getByText("Online Consultation")).toBeInTheDocument();
    expect(screen.getByText("In-Person Consultation")).toBeInTheDocument();

    expect(screen.getByText("Pending")).toBeInTheDocument();
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(screen.getByText("Completed")).toBeInTheDocument();
    expect(screen.getByText("Cancelled")).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: /contact support/i })
    ).toHaveAttribute("href", "/contact?subject=appointment");

    // Interactive FAQ accordion open & close
    const faqTrigger = screen.getByRole("button", {
      name: /can the ai health assistant replace a doctor/i,
    });
    expect(faqTrigger).toHaveAttribute("aria-expanded", "false");

    await user.click(faqTrigger);
    expect(faqTrigger).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText(/does not replace professional medical advice/i)
    ).toBeVisible();

    await user.click(faqTrigger);
    expect(faqTrigger).toHaveAttribute("aria-expanded", "false");
  });
});
