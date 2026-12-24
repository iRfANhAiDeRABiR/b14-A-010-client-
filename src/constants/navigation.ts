import {
  ADMIN_ROUTES,
  OPERATOR_ROUTES,
  PATIENT_ROUTES,
  PRIVATE_ROUTES,
  PUBLIC_ROUTES,
  ROUTE_HELPERS,
} from "@/constants/routes";
import { publicEnv } from "@/lib/env";
import type {
  FooterLinkGroup,
  NavItem,
  NavMatchMode,
  RoleNavigationProfile,
  SocialLinkItem,
  UserRole,
} from "@/types";

export const MAIN_NAV_ITEMS: readonly NavItem[] = [
  {
    label: "Home",
    href: PUBLIC_ROUTES.HOME,
    icon: "home",
    matchMode: "exact",
  },
  {
    label: "Find Specialists",
    href: PUBLIC_ROUTES.DOCTORS,
    icon: "stethoscope",
    matchMode: "prefix",
  },
  {
    label: "Clinics & Departments",
    href: PUBLIC_ROUTES.CLINICS,
    icon: "building",
    matchMode: "prefix",
  },
  {
    label: "How It Works",
    href: PUBLIC_ROUTES.HOW_IT_WORKS,
    icon: "listChecks",
    matchMode: "prefix",
  },
  {
    label: "AI Health Assistant",
    href: PUBLIC_ROUTES.AI_ASSISTANT,
    icon: "sparkles",
    matchMode: "prefix",
    highlight: true,
  },
] as const;

export const ROLE_NAVIGATION_CONFIG: Record<UserRole, RoleNavigationProfile> = {
  patient: {
    badgeLabel: "Patient",
    items: [
      {
        label: "Dashboard",
        href: PATIENT_ROUTES.ROOT,
        icon: "layoutDashboard",
        matchMode: "exact",
        allowedRoles: ["patient"],
      },
      {
        label: "My Appointments",
        href: PATIENT_ROUTES.APPOINTMENTS,
        icon: "calendarCheck",
        matchMode: "prefix",
        allowedRoles: ["patient"],
      },
      {
        label: "Saved Specialists",
        href: PATIENT_ROUTES.SAVED,
        icon: "heart",
        matchMode: "prefix",
        allowedRoles: ["patient"],
      },
      {
        label: "Payment History",
        href: PATIENT_ROUTES.PAYMENTS,
        icon: "creditCard",
        matchMode: "prefix",
        allowedRoles: ["patient"],
      },
      {
        label: "Profile Settings",
        href: PRIVATE_ROUTES.PROFILE,
        icon: "settings",
        matchMode: "prefix",
        allowedRoles: ["patient", "operator", "admin"],
      },
    ],
  },
  operator: {
    badgeLabel: "Doctor",
    items: [
      {
        label: "Dashboard",
        href: OPERATOR_ROUTES.ROOT,
        icon: "layoutDashboard",
        matchMode: "exact",
        allowedRoles: ["operator"],
      },
      {
        label: "Manage Schedule",
        href: OPERATOR_ROUTES.SLOTS,
        icon: "calendarClock",
        matchMode: "prefix",
        allowedRoles: ["operator"],
      },
      {
        label: "Schedule Queue",
        href: OPERATOR_ROUTES.QUEUE,
        icon: "clipboardList",
        matchMode: "prefix",
        allowedRoles: ["operator"],
      },
      {
        label: "Analytics & Earnings",
        href: OPERATOR_ROUTES.ANALYTICS,
        icon: "barChart",
        matchMode: "prefix",
        allowedRoles: ["operator"],
      },
      {
        label: "Profile Settings",
        href: PRIVATE_ROUTES.PROFILE,
        icon: "settings",
        matchMode: "prefix",
        allowedRoles: ["patient", "operator", "admin"],
      },
    ],
  },
  admin: {
    badgeLabel: "Admin",
    items: [
      {
        label: "Dashboard",
        href: ADMIN_ROUTES.ROOT,
        icon: "layoutDashboard",
        matchMode: "exact",
        allowedRoles: ["admin"],
      },
      {
        label: "Manage Users",
        href: ADMIN_ROUTES.USERS,
        icon: "users",
        matchMode: "prefix",
        allowedRoles: ["admin"],
      },
      {
        label: "Doctor Verification",
        href: ADMIN_ROUTES.DOCTORS,
        icon: "shieldCheck",
        matchMode: "prefix",
        allowedRoles: ["admin"],
      },
      {
        label: "All Appointments",
        href: ADMIN_ROUTES.BOOKINGS,
        icon: "calendarRange",
        matchMode: "prefix",
        allowedRoles: ["admin"],
      },
      {
        label: "Transactions",
        href: ADMIN_ROUTES.TRANSACTIONS,
        icon: "receipt",
        matchMode: "prefix",
        allowedRoles: ["admin"],
      },
      {
        label: "Profile Settings",
        href: PRIVATE_ROUTES.PROFILE,
        icon: "settings",
        matchMode: "prefix",
        allowedRoles: ["patient", "operator", "admin"],
      },
    ],
  },
};

export const MEDICAL_DEPARTMENT_NAMES = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
  "General Medicine",
] as const;

export const FOOTER_QUICK_LINKS: FooterLinkGroup = {
  title: "Quick Links",
  links: [
    { label: "Home", href: PUBLIC_ROUTES.HOME },
    { label: "Find Specialists", href: PUBLIC_ROUTES.DOCTORS },
    { label: "Clinics & Departments", href: PUBLIC_ROUTES.CLINICS },
    { label: "How It Works", href: PUBLIC_ROUTES.HOW_IT_WORKS },
    { label: "About Us", href: PUBLIC_ROUTES.ABOUT },
    { label: "Contact", href: PUBLIC_ROUTES.CONTACT },
  ],
};

export const FOOTER_DEPARTMENT_LINKS: FooterLinkGroup = {
  title: "Medical Departments",
  links: MEDICAL_DEPARTMENT_NAMES.map((department) => ({
    label: department,
    href: ROUTE_HELPERS.doctorsByDepartment(department),
  })),
};

export const FOOTER_PATIENT_SERVICES: FooterLinkGroup = {
  title: "Patient Services",
  links: [
    { label: "Book Appointment", href: PUBLIC_ROUTES.DOCTORS },
    { label: "AI Health Assistant", href: PUBLIC_ROUTES.AI_ASSISTANT },
    { label: "My Appointments", href: PATIENT_ROUTES.APPOINTMENTS },
    { label: "Saved Specialists", href: PATIENT_ROUTES.SAVED },
    { label: "Payment History", href: PATIENT_ROUTES.PAYMENTS },
    { label: "Patient Dashboard", href: PATIENT_ROUTES.ROOT },
  ],
};

export const FOOTER_SUPPORT_LINKS: FooterLinkGroup = {
  title: "Support",
  links: [
    { label: "Contact Support", href: PUBLIC_ROUTES.CONTACT },
    { label: "Booking Guide", href: PUBLIC_ROUTES.HOW_IT_WORKS },
    { label: "AI Triage Guidance", href: PUBLIC_ROUTES.AI_ASSISTANT },
    { label: "About CareSync", href: PUBLIC_ROUTES.ABOUT },
  ],
};

export const SOCIAL_LINKS: readonly SocialLinkItem[] = [
  {
    platform: "x",
    label: "CareSync on X",
    href: publicEnv.socialUrls.x,
  },
  {
    platform: "facebook",
    label: "CareSync on Facebook",
    href: publicEnv.socialUrls.facebook,
  },
  {
    platform: "instagram",
    label: "CareSync on Instagram",
    href: publicEnv.socialUrls.instagram,
  },
  {
    platform: "linkedin",
    label: "CareSync on LinkedIn",
    href: publicEnv.socialUrls.linkedin,
  },
] as const;

export function getRoleNavigation(role: UserRole): RoleNavigationProfile {
  return ROLE_NAVIGATION_CONFIG[role];
}

function normalizePath(path: string): string {
  const withoutQuery = path.split(/[?#]/)[0] ?? "";
  if (withoutQuery === "" || withoutQuery === "/") {
    return "/";
  }
  return withoutQuery.replace(/\/+$/, "");
}

export function isNavRouteActive(
  pathname: string | null | undefined,
  href: string,
  matchMode: NavMatchMode
): boolean {
  if (!pathname) {
    return false;
  }

  const current = normalizePath(pathname);
  const target = normalizePath(href);

  if (matchMode === "exact" || target === "/") {
    return current === target;
  }

  return current === target || current.startsWith(`${target}/`);
}
