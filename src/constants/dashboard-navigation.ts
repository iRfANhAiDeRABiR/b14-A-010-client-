import {
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  ChartNoAxesCombined,
  CreditCard,
  Headphones,
  Heart,
  Layers,
  LayoutDashboard,
  MessagesSquare,
  ReceiptText,
  Sparkles,
  Stethoscope,
  UserRound,
  Users,
  UsersRound,
} from "lucide-react";

import {
  ADMIN_ROUTES,
  OPERATOR_ROUTES,
  PATIENT_ROUTES,
  PRIVATE_ROUTES,
  PUBLIC_ROUTES,
  ROUTE_HELPERS,
} from "@/constants/routes";
import type { UserRole } from "@/types";
import type {
  DashboardBreadcrumbItem,
  DashboardNavItem,
  DashboardWorkspaceMeta,
} from "@/types/dashboard";

export const DASHBOARD_SIDEBAR_STORAGE_KEY =
  "caresync-dashboard-sidebar" as const;

export const DASHBOARD_WORKSPACES: Record<UserRole, DashboardWorkspaceMeta> = {
  patient: {
    role: "patient",
    workspaceTitle: "Patient Dashboard",
    roleLabel: "Patient",
    homeHref: PATIENT_ROUTES.ROOT,
    groups: [
      {
        label: "Main",
        items: [
          {
            label: "Overview",
            href: PATIENT_ROUTES.ROOT,
            icon: LayoutDashboard,
            match: "exact",
            group: "Main",
            available: true,
          },
          {
            label: "My Appointments",
            href: PATIENT_ROUTES.APPOINTMENTS,
            icon: CalendarDays,
            match: "prefix",
            group: "Main",
            available: true,
          },
          {
            label: "Payment History",
            href: PATIENT_ROUTES.PAYMENTS,
            icon: CreditCard,
            match: "prefix",
            group: "Main",
            available: true,
          },
          {
            label: "Saved Specialists",
            href: PATIENT_ROUTES.SAVED,
            icon: Heart,
            match: "prefix",
            group: "Main",
            available: true,
          },
        ],
      },
      {
        label: "Discover",
        items: [
          {
            label: "Find Specialists",
            href: PUBLIC_ROUTES.DOCTORS,
            icon: Stethoscope,
            match: "prefix",
            group: "Discover",
            available: true,
          },
          {
            label: "AI Health Assistant",
            href: PUBLIC_ROUTES.AI_ASSISTANT,
            icon: Sparkles,
            match: "prefix",
            group: "Discover",
            available: false,
          },
        ],
      },
      {
        label: "Account",
        items: [
          {
            label: "My Profile",
            href: PRIVATE_ROUTES.PROFILE,
            icon: UserRound,
            match: "exact",
            group: "Account",
            available: true,
          },
          {
            label: "Contact Support",
            href: PUBLIC_ROUTES.CONTACT,
            icon: Headphones,
            match: "prefix",
            group: "Account",
            available: true,
          },
        ],
      },
    ],
  },
  operator: {
    role: "operator",
    workspaceTitle: "Doctor Workspace",
    roleLabel: "Doctor / Operator",
    homeHref: OPERATOR_ROUTES.ROOT,
    groups: [
      {
        label: "Main",
        items: [
          {
            label: "Overview",
            href: OPERATOR_ROUTES.ROOT,
            icon: LayoutDashboard,
            match: "exact",
            group: "Main",
            available: true,
          },
          {
            label: "Manage Schedule",
            href: OPERATOR_ROUTES.SLOTS,
            icon: CalendarClock,
            match: "prefix",
            group: "Main",
            available: true,
          },
          {
            label: "Patient Queue",
            href: OPERATOR_ROUTES.QUEUE,
            icon: UsersRound,
            match: "prefix",
            group: "Main",
            available: true,
          },
          {
            label: "Analytics & Earnings",
            href: OPERATOR_ROUTES.ANALYTICS,
            icon: ChartNoAxesCombined,
            match: "prefix",
            group: "Main",
            available: true,
          },
        ],
      },
      {
        label: "Professional",
        items: [
          {
            label: "Professional Profile",
            href: OPERATOR_ROUTES.PROFILE,
            icon: Stethoscope,
            match: "prefix",
            group: "Professional",
            available: true,
          },
        ],
      },
      {
        label: "Account",
        items: [
          {
            label: "My Profile",
            href: PRIVATE_ROUTES.PROFILE,
            icon: UserRound,
            match: "exact",
            group: "Account",
            available: true,
          },
          {
            label: "Contact Support",
            href: ROUTE_HELPERS.contactWithSubject("doctor-registration"),
            icon: Headphones,
            match: "prefix",
            group: "Account",
            available: true,
          },
        ],
      },
    ],
  },
  admin: {
    role: "admin",
    workspaceTitle: "Administration",
    roleLabel: "Administrator",
    homeHref: ADMIN_ROUTES.ROOT,
    groups: [
      {
        label: "Main",
        items: [
          {
            label: "Overview",
            href: ADMIN_ROUTES.ROOT,
            icon: LayoutDashboard,
            match: "exact",
            group: "Main",
            available: true,
          },
        ],
      },
      {
        label: "Management",
        items: [
          {
            label: "Manage Users",
            href: ADMIN_ROUTES.USERS,
            icon: Users,
            match: "prefix",
            group: "Management",
            available: true,
          },
          {
            label: "Doctor Verification",
            href: ADMIN_ROUTES.DOCTORS,
            icon: BadgeCheck,
            match: "prefix",
            group: "Management",
            available: true,
          },
          {
            label: "Departments",
            href: ADMIN_ROUTES.DEPARTMENTS,
            icon: Layers,
            match: "prefix",
            group: "Management",
            available: true,
          },
        ],
      },
      {
        label: "Operations",
        items: [
          {
            label: "All Appointments",
            href: ADMIN_ROUTES.BOOKINGS,
            icon: CalendarDays,
            match: "prefix",
            group: "Operations",
            available: true,
          },
          {
            label: "Transactions",
            href: ADMIN_ROUTES.TRANSACTIONS,
            icon: ReceiptText,
            match: "prefix",
            group: "Operations",
            available: true,
          },
          {
            label: "Support Tickets",
            href: ADMIN_ROUTES.TICKETS,
            icon: MessagesSquare,
            match: "prefix",
            group: "Operations",
            available: true,
          },
        ],
      },
      {
        label: "Account",
        items: [
          {
            label: "My Profile",
            href: PRIVATE_ROUTES.PROFILE,
            icon: UserRound,
            match: "exact",
            group: "Account",
            available: true,
          },
        ],
      },
    ],
  },
};

export function getDashboardWorkspace(role: UserRole): DashboardWorkspaceMeta {
  return DASHBOARD_WORKSPACES[role];
}

function stripQueryAndTrailingSlash(href: string): string {
  const noQuery = href.split(/[?#]/)[0] ?? "";
  if (!noQuery || noQuery === "/") {
    return "/";
  }
  return noQuery.replace(/\/+$/, "");
}

export function isDashboardNavItemActive(
  pathname: string | null | undefined,
  item: Pick<DashboardNavItem, "href" | "match">
): boolean {
  if (!pathname) {
    return false;
  }

  const current = stripQueryAndTrailingSlash(pathname);
  const target = stripQueryAndTrailingSlash(item.href);

  if (item.match === "exact" || target === "/") {
    return current === target;
  }

  return current === target || current.startsWith(`${target}/`);
}

const EXACT_BREADCRUMB_LABELS: Record<string, string> = {
  [PRIVATE_ROUTES.DASHBOARD]: "Overview",
  [PRIVATE_ROUTES.PROFILE]: "My Profile",
  [PATIENT_ROUTES.ROOT]: "Overview",
  [PATIENT_ROUTES.APPOINTMENTS]: "Appointments",
  [PATIENT_ROUTES.PAYMENTS]: "Payment History",
  [PATIENT_ROUTES.SAVED]: "Saved Specialists",
  [OPERATOR_ROUTES.ROOT]: "Overview",
  [OPERATOR_ROUTES.PROFILE]: "Professional Profile",
  [OPERATOR_ROUTES.SLOTS]: "Manage Schedule",
  [OPERATOR_ROUTES.QUEUE]: "Patient Queue",
  [OPERATOR_ROUTES.ANALYTICS]: "Analytics & Earnings",
  [ADMIN_ROUTES.ROOT]: "Overview",
  [ADMIN_ROUTES.USERS]: "Manage Users",
  [ADMIN_ROUTES.DOCTORS]: "Doctor Verification",
  [ADMIN_ROUTES.DEPARTMENTS]: "Departments",
  [ADMIN_ROUTES.BOOKINGS]: "All Appointments",
  [ADMIN_ROUTES.TRANSACTIONS]: "Transactions",
  [ADMIN_ROUTES.TICKETS]: "Support Tickets",
};

const DYNAMIC_SECTION_LABELS: readonly {
  prefix: string;
  sectionLabel: string;
  detailLabel: string;
}[] = [
  {
    prefix: `${OPERATOR_ROUTES.QUEUE}/`,
    sectionLabel: "Patient Queue",
    detailLabel: "Consultation Details",
  },
  {
    prefix: `${PATIENT_ROUTES.APPOINTMENTS}/`,
    sectionLabel: "Appointments",
    detailLabel: "Appointment Details",
  },
  {
    prefix: `${PATIENT_ROUTES.PAYMENTS}/`,
    sectionLabel: "Payment History",
    detailLabel: "Transaction Details",
  },
  {
    prefix: `${ADMIN_ROUTES.DOCTORS}/`,
    sectionLabel: "Doctor Verification",
    detailLabel: "Application Review",
  },
  {
    prefix: `${ADMIN_ROUTES.BOOKINGS}/`,
    sectionLabel: "All Appointments",
    detailLabel: "Appointment Details",
  },
  {
    prefix: `${ADMIN_ROUTES.TRANSACTIONS}/`,
    sectionLabel: "Transactions",
    detailLabel: "Transaction Details",
  },
  {
    prefix: `${ADMIN_ROUTES.TICKETS}/`,
    sectionLabel: "Support Tickets",
    detailLabel: "Ticket Details",
  },
];

/**
 * Generates clean, human-readable breadcrumbs from a dashboard pathname without ever
 * exposing raw MongoDB IDs or unreadable internal route segments.
 */
export function resolveDashboardBreadcrumbs(
  pathname: string | null | undefined,
  role: UserRole | null | undefined
): DashboardBreadcrumbItem[] {
  const cleanPath = stripQueryAndTrailingSlash(
    pathname ?? PRIVATE_ROUTES.DASHBOARD
  );
  const homeHref = role
    ? DASHBOARD_WORKSPACES[role].homeHref
    : PRIVATE_ROUTES.DASHBOARD;

  const exactLabel = EXACT_BREADCRUMB_LABELS[cleanPath];
  if (exactLabel) {
    if (exactLabel === "Overview") {
      return [{ label: "Dashboard", href: homeHref }, { label: "Overview" }];
    }
    return [{ label: "Dashboard", href: homeHref }, { label: exactLabel }];
  }

  if (cleanPath.startsWith(`${PATIENT_ROUTES.PAYMENTS}/`)) {
    if (cleanPath.endsWith("/invoice")) {
      const transactionPath = cleanPath.slice(0, -"/invoice".length);
      return [
        { label: "Dashboard", href: homeHref },
        { label: "Payment History", href: PATIENT_ROUTES.PAYMENTS },
        { label: "Transaction Details", href: transactionPath },
        { label: "Invoice Preview" },
      ];
    }
    return [
      { label: "Dashboard", href: homeHref },
      { label: "Payment History", href: PATIENT_ROUTES.PAYMENTS },
      { label: "Transaction Details" },
    ];
  }

  if (cleanPath.startsWith(`${OPERATOR_ROUTES.QUEUE}/`)) {
    if (cleanPath.endsWith("/prescription")) {
      const consultationPath = cleanPath.slice(0, -"/prescription".length);
      return [
        { label: "Dashboard", href: homeHref },
        { label: "Patient Queue", href: OPERATOR_ROUTES.QUEUE },
        { label: "Consultation Details", href: consultationPath },
        { label: "Digital Prescription" },
      ];
    }
    return [
      { label: "Dashboard", href: homeHref },
      { label: "Patient Queue", href: OPERATOR_ROUTES.QUEUE },
      { label: "Consultation Details" },
    ];
  }

  for (const dynamicMatch of DYNAMIC_SECTION_LABELS) {
    if (cleanPath.startsWith(dynamicMatch.prefix)) {
      const sectionHref = dynamicMatch.prefix.slice(0, -1);
      return [
        { label: "Dashboard", href: homeHref },
        { label: dynamicMatch.sectionLabel, href: sectionHref },
        { label: dynamicMatch.detailLabel },
      ];
    }
  }

  return [{ label: "Dashboard", href: homeHref }, { label: "Overview" }];
}
