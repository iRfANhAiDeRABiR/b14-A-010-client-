"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  LifeBuoy,
  Mail,
  PhoneCall,
  TriangleAlert,
} from "lucide-react";

import {
  buildSafeTelHref,
  CONTACT_CONFIG,
  type ContactConfig,
} from "@/constants/contact";
import {
  ADMIN_ROUTES,
  OPERATOR_ROUTES,
  PATIENT_ROUTES,
  PRIVATE_ROUTES,
  PUBLIC_ROUTES,
} from "@/constants/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { SupportHours } from "@/features/contact/components/support-hours";

export interface ContactSupportInfoProps {
  config?: ContactConfig;
}

const PUBLIC_RESOURCE_LINKS = [
  { label: "How CareSync Works", href: PUBLIC_ROUTES.HOW_IT_WORKS },
  { label: "Find Medical Specialists", href: PUBLIC_ROUTES.DOCTORS },
  { label: "Clinics & Departments", href: PUBLIC_ROUTES.CLINICS },
  { label: "AI Health Assistant", href: PUBLIC_ROUTES.AI_ASSISTANT },
] as const;

export function ContactSupportInfo({
  config = CONTACT_CONFIG,
}: ContactSupportInfoProps) {
  const { isAuthenticated, role } = useAuth();

  const telHref = buildSafeTelHref(config.supportPhone);
  const mailHref = config.supportEmail
    ? `mailto:${config.supportEmail}`
    : null;

  const roleQuickLinks =
    isAuthenticated && role === "patient"
      ? [
          { label: "My Appointments", href: PATIENT_ROUTES.APPOINTMENTS },
          { label: "Payment History", href: PATIENT_ROUTES.PAYMENTS },
          { label: "Saved Specialists", href: PATIENT_ROUTES.SAVED },
          { label: "Profile Settings", href: PRIVATE_ROUTES.PROFILE },
        ]
      : isAuthenticated && role === "operator"
        ? [
            { label: "Manage Schedule", href: OPERATOR_ROUTES.SLOTS },
            { label: "Patient Queue", href: OPERATOR_ROUTES.QUEUE },
            { label: "Professional Profile", href: PRIVATE_ROUTES.PROFILE },
          ]
        : isAuthenticated && role === "admin"
          ? [
              { label: "Administration Dashboard", href: ADMIN_ROUTES.ROOT },
              { label: "Support Tickets", href: ADMIN_ROUTES.TICKETS },
            ]
          : [];

  return (
    <aside
      aria-label="Other ways to reach CareSync support"
      className="space-y-6 rounded-2xl border border-border bg-card p-6 shadow-xs"
    >
      <div className="space-y-1">
        <h2 className="font-heading text-xl font-bold tracking-tight text-foreground">
          Other Ways to Reach Us
        </h2>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Direct support channels, schedule details, and quick links to manage
          your care.
        </p>
      </div>

      <div className="divide-y divide-border/70">
        {/* Phone Support (shown when configured) */}
        {telHref && config.supportPhoneDisplay ? (
          <div className="space-y-2 py-4 first:pt-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <PhoneCall
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <h3>Phone Support</h3>
            </div>
            <div className="space-y-1 pl-6">
              <a
                href={telHref}
                className="text-sm font-semibold text-primary hover:underline"
              >
                {config.supportPhoneDisplay}
              </a>
              <p className="text-xs text-muted-foreground">
                For platform account, booking, and billing questions.
              </p>
            </div>
          </div>
        ) : null}

        {/* Email Support (shown when configured) */}
        {mailHref && config.supportEmail ? (
          <div className="space-y-2 py-4 first:pt-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Mail
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <h3>Email Support</h3>
            </div>
            <div className="space-y-1 pl-6">
              <a
                href={mailHref}
                className="break-all text-sm font-semibold text-primary hover:underline"
              >
                {config.supportEmail}
              </a>
              <p className="text-xs text-muted-foreground">
                Include your ticket reference if following up on a request.
              </p>
            </div>
          </div>
        ) : null}

        {/* Support Hours */}
        <div className="py-4 first:pt-0">
          <SupportHours
            schedule={config.supportSchedule}
            hoursLabel={config.supportHours}
            timezone={config.supportTimezone}
          />
        </div>

        {/* Helpful Public Resources */}
        <div className="space-y-2.5 py-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <LifeBuoy
              className="size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <h3>Helpful Resources</h3>
          </div>
          <ul className="space-y-1.5 pl-6">
            {PUBLIC_RESOURCE_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Role-specific Quick Links for Authenticated Users */}
        {roleQuickLinks.length > 0 ? (
          <div className="space-y-2.5 py-4">
            <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Your Account Shortcuts
            </h3>
            <ul className="space-y-1.5">
              {roleQuickLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-sm font-medium text-foreground transition-colors hover:text-primary"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight
                      className="size-3.5 text-primary"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* Emergency Reminder */}
        <div className="space-y-2 pt-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-destructive">
            <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
            <h3>Medical Emergencies</h3>
          </div>
          <p className="pl-6 text-xs leading-relaxed text-muted-foreground">
            For urgent medical emergencies in Bangladesh, call{" "}
            <a
              href={config.emergencyHelpline.telHref}
              className="font-semibold text-foreground underline underline-offset-2 hover:text-destructive"
            >
              {config.emergencyHelpline.number}
            </a>{" "}
            or{" "}
            <a
              href="#emergency-helpline"
              className="font-medium text-primary hover:underline"
            >
              view emergency details above
            </a>
            .
          </p>
        </div>
      </div>
    </aside>
  );
}
