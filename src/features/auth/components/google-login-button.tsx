"use client";

import * as React from "react";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { Loader2 } from "lucide-react";
import { useTheme } from "next-themes";

import { useAuth } from "@/features/auth/hooks/use-auth";
import type {
  AuthUser,
  PublicRegistrationRole,
} from "@/features/auth/types/auth.types";
import { mapAuthErrorMessage } from "@/features/auth/utils/auth.utils";
import { publicEnv } from "@/lib/env";
import { cn } from "@/lib/utils";

function GoogleGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4 shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.14-4.06 1.14-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.28A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.28v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l4 3.1C6.23 6.88 8.88 4.77 12 4.77Z"
      />
    </svg>
  );
}

export interface GoogleLoginButtonProps {
  mode: "login" | "register";
  selectedRole?: PublicRegistrationRole;
  disabled?: boolean;
  onSuccess?: (user: AuthUser) => void;
  onError?: (message: string) => void;
  className?: string;
}

const emptySubscribe = () => () => {};

function useIsHydrated(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function GoogleLoginButton({
  mode,
  selectedRole,
  disabled = false,
  onSuccess,
  onError,
  className,
}: GoogleLoginButtonProps) {
  const { googleLogin } = useAuth();
  const { resolvedTheme } = useTheme();
  const isHydrated = useIsHydrated();
  const [isExchanging, setIsExchanging] = React.useState(false);

  const clientId = publicEnv.googleClientId.trim();
  const buttonLabel =
    mode === "register" ? "Sign up with Google" : "Continue with Google";

  const handleCredentialSuccess = async (response: CredentialResponse) => {
    const credential = response.credential?.trim();
    if (!credential) {
      onError?.("Google sign-in could not be completed. Please try again.");
      return;
    }

    if (isExchanging) {
      return;
    }

    setIsExchanging(true);
    try {
      const user = await googleLogin(
        mode === "register" && selectedRole
          ? { credential, role: selectedRole }
          : { credential }
      );
      onSuccess?.(user);
    } catch (error) {
      onError?.(mapAuthErrorMessage(error, "google"));
    } finally {
      setIsExchanging(false);
    }
  };

  const handleGoogleFailure = () => {
    onError?.("Google sign-in could not be completed. Please try again.");
  };

  if (!clientId) {
    return (
      <div className={cn("space-y-2", className)}>
        <button
          type="button"
          disabled
          aria-disabled="true"
          className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-[10px] border border-border bg-card px-4 text-sm font-medium text-muted-foreground opacity-70"
        >
          <GoogleGlyph />
          <span>{buttonLabel}</span>
        </button>
        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          Google sign-in is currently unavailable until{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-[11px]">
            NEXT_PUBLIC_GOOGLE_CLIENT_ID
          </code>{" "}
          is configured.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("relative w-full", className)}>
      <div
        className={cn(
          "flex min-h-12 w-full items-center justify-center overflow-hidden rounded-[10px]",
          (disabled || isExchanging) && "pointer-events-none opacity-60"
        )}
      >
        <GoogleLogin
          onSuccess={handleCredentialSuccess}
          onError={handleGoogleFailure}
          text={mode === "register" ? "signup_with" : "continue_with"}
          shape="rectangular"
          size="large"
          theme={isHydrated && resolvedTheme === "dark" ? "filled_black" : "outline"}
          width="400"
        />
      </div>

      {isExchanging ? (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 flex items-center justify-center gap-2 rounded-[10px] bg-card/85 text-xs font-medium text-foreground backdrop-blur-[1px]"
        >
          <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
          <span>Verifying with Google...</span>
        </div>
      ) : null}
    </div>
  );
}
