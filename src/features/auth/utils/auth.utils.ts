import { AUTH_ROUTES, PRIVATE_ROUTES, ROUTE_HELPERS } from "@/constants/routes";
import { isApiClientError } from "@/lib/api";
import type { NavAuthUser, UserRole } from "@/types";
import type { AuthUser } from "@/features/auth/types/auth.types";

export const AUTH_QUERY_KEY = ["auth", "me"] as const;

export function getDashboardPath(role: UserRole): string {
  return ROUTE_HELPERS.dashboardByRole(role);
}

function stripQueryAndHash(path: string): string {
  return (path.split(/[?#]/)[0] ?? "").replace(/\/+$/, "") || "/";
}

function isAuthRoutePath(pathname: string): boolean {
  const normalized = stripQueryAndHash(pathname);
  return (
    normalized === AUTH_ROUTES.LOGIN ||
    normalized.startsWith(`${AUTH_ROUTES.LOGIN}/`) ||
    normalized === AUTH_ROUTES.REGISTER ||
    normalized.startsWith(`${AUTH_ROUTES.REGISTER}/`)
  );
}

export function canRoleAccessPath(role: UserRole, pathname: string): boolean {
  const normalized = stripQueryAndHash(pathname);

  if (
    normalized === PRIVATE_ROUTES.DASHBOARD ||
    normalized === PRIVATE_ROUTES.PROFILE ||
    normalized.startsWith(`${PRIVATE_ROUTES.PROFILE}/`)
  ) {
    return true;
  }

  if (
    normalized === PRIVATE_ROUTES.PATIENT ||
    normalized.startsWith(`${PRIVATE_ROUTES.PATIENT}/`) ||
    normalized === "/book" ||
    normalized.startsWith("/book/") ||
    normalized === "/booking" ||
    normalized.startsWith("/booking/") ||
    normalized === "/checkout" ||
    normalized.startsWith("/checkout/") ||
    normalized === "/success" ||
    normalized === "/fail" ||
    normalized === "/cancel"
  ) {
    return role === "patient";
  }

  if (
    normalized === PRIVATE_ROUTES.OPERATOR ||
    normalized.startsWith(`${PRIVATE_ROUTES.OPERATOR}/`)
  ) {
    return role === "operator";
  }

  if (
    normalized === PRIVATE_ROUTES.ADMIN ||
    normalized.startsWith(`${PRIVATE_ROUTES.ADMIN}/`)
  ) {
    return role === "admin";
  }

  return true;
}

export function getSafeReturnToPath(
  rawReturnTo: string | null | undefined,
  role?: UserRole | null
): string | null {
  if (!rawReturnTo || typeof rawReturnTo !== "string") {
    return null;
  }

  const trimmed = rawReturnTo.trim();
  if (!trimmed || trimmed.length > 512) {
    return null;
  }

  // Reject control characters, backslashes, or non-root-relative paths
  if (
    /[\u0000-\u001F\u007F\\]/.test(trimmed) ||
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//")
  ) {
    return null;
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return null;
  }

  const lowerDecoded = decoded.toLowerCase();
  if (
    decoded.startsWith("//") ||
    decoded.includes("\\") ||
    lowerDecoded.includes("javascript:") ||
    lowerDecoded.includes("data:") ||
    lowerDecoded.includes("vbscript:") ||
    /^\/[a-z][a-z0-9+.-]*:/i.test(decoded)
  ) {
    return null;
  }

  // Verify URL resolves strictly to the same synthetic origin
  try {
    const syntheticOrigin = "https://caresync.local";
    const resolved = new URL(trimmed, syntheticOrigin);
    if (resolved.origin !== syntheticOrigin) {
      return null;
    }

    const safePath = `${resolved.pathname}${resolved.search}${resolved.hash}`;

    if (isAuthRoutePath(resolved.pathname)) {
      return null;
    }

    if (role && !canRoleAccessPath(role, resolved.pathname)) {
      return null;
    }

    return safePath;
  } catch {
    return null;
  }
}

export function buildLoginRedirectUrl(
  returnTo: string | null | undefined
): string {
  const safePath = getSafeReturnToPath(returnTo);
  if (!safePath) {
    return AUTH_ROUTES.LOGIN;
  }

  return `${AUTH_ROUTES.LOGIN}?returnTo=${encodeURIComponent(safePath)}`;
}

export function resolvePostAuthRedirect(
  role: UserRole,
  rawReturnTo?: string | null
): string {
  const safeReturnTo = getSafeReturnToPath(rawReturnTo, role);
  return safeReturnTo ?? getDashboardPath(role);
}

export function isSafeImagePreviewUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    return (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      parsed.hostname.length > 0
    );
  } catch {
    return false;
  }
}

export function toNavAuthUser(user: AuthUser | null): NavAuthUser | null {
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    fullName: user.name,
    email: user.email,
    profileImage: user.profileImage,
    role: user.role,
    accountStatus: user.accountStatus,
    verificationStatus: user.verificationStatus,
  };
}

export function isUnauthenticatedError(error: unknown): boolean {
  return isApiClientError(error) && error.status === 401;
}

export function isBackendUnavailableError(error: unknown): boolean {
  if (!isApiClientError(error)) {
    return false;
  }

  if (error.isNetworkError || error.status === 0) {
    return true;
  }

  return error.status === 502 || error.status === 503 || error.status === 504;
}

export type AuthErrorContext =
  | "login"
  | "register"
  | "google"
  | "logout"
  | "session";

export function mapAuthErrorMessage(
  error: unknown,
  context: AuthErrorContext
): string {
  if (isApiClientError(error)) {
    const code = error.code?.toUpperCase();

    if (error.isNetworkError || error.status === 0 || error.status === 502 || error.status === 503 || error.status === 504) {
      return "We couldn't connect to the server. Please try again.";
    }

    if (
      code === "ACCOUNT_SUSPENDED" ||
      (error.status === 403 && error.message.toLowerCase().includes("suspend"))
    ) {
      return "Your account is currently suspended. Please contact support.";
    }

    if (
      code === "EMAIL_ALREADY_EXISTS" ||
      code === "DUPLICATE_EMAIL" ||
      (context === "register" && error.status === 409)
    ) {
      return "An account with this email already exists.";
    }

    if (
      code === "INVALID_CREDENTIALS" ||
      (context === "login" && error.status === 401)
    ) {
      return "The email or password you entered is incorrect.";
    }

    if (code === "SESSION_EXPIRED") {
      return "Your session has expired. Please sign in again.";
    }

    if (context === "google" || code === "GOOGLE_AUTH_FAILED") {
      if (error.status === 403 && error.message.toLowerCase().includes("suspend")) {
        return "Your account is currently suspended. Please contact support.";
      }
      return "Google sign-in could not be completed. Please try again.";
    }

    if (error.status >= 500) {
      return "We couldn't connect to the server. Please try again.";
    }

    if (error.message && error.message.trim().length > 0) {
      return error.message.trim();
    }
  }

  switch (context) {
    case "login":
      return "Unable to sign in right now. Please try again.";
    case "register":
      return "Unable to create your account right now. Please try again.";
    case "google":
      return "Google sign-in could not be completed. Please try again.";
    case "logout":
      return "Unable to sign out right now. Please try again.";
    case "session":
    default:
      return "Your session has expired. Please sign in again.";
  }
}
