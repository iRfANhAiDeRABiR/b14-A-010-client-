import type { UserRole, VerificationStatus } from "./domain";

export type NavMatchMode = "exact" | "prefix";

export type NavIconName =
  | "home"
  | "stethoscope"
  | "building"
  | "listChecks"
  | "sparkles"
  | "layoutDashboard"
  | "calendarCheck"
  | "heart"
  | "creditCard"
  | "settings"
  | "calendarClock"
  | "clipboardList"
  | "barChart"
  | "users"
  | "shieldCheck"
  | "calendarRange"
  | "receipt";

export interface NavItem {
  label: string;
  href: string;
  icon: NavIconName;
  matchMode: NavMatchMode;
  allowedRoles?: UserRole[];
  external?: boolean;
  highlight?: boolean;
}

export interface FooterLinkItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface FooterLinkGroup {
  title: string;
  links: FooterLinkItem[];
}

export type SocialPlatform = "x" | "facebook" | "instagram" | "linkedin";

export interface SocialLinkItem {
  platform: SocialPlatform;
  label: string;
  href: string | null;
}

export type AccountStatus = "active" | "suspended" | "pending";

export interface NavAuthUser {
  id: string;
  fullName: string;
  email: string;
  profileImage?: string | null;
  role: UserRole;
  accountStatus?: AccountStatus;
  verificationStatus?: VerificationStatus;
}

export interface NavAuthState {
  user: NavAuthUser | null;
  isLoading?: boolean;
  onLogout?: () => Promise<void> | void;
}

export interface RoleNavigationProfile {
  badgeLabel: string;
  items: NavItem[];
}
