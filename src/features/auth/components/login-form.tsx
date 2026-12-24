"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { AUTH_ROUTES } from "@/constants/routes";
import { GoogleLoginButton } from "@/features/auth/components/google-login-button";
import { PasswordInput } from "@/features/auth/components/password-input";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  loginSchema,
  type LoginFormValues,
} from "@/features/auth/schemas/auth.schema";
import type { AuthUser } from "@/features/auth/types/auth.types";
import {
  getSafeReturnToPath,
  mapAuthErrorMessage,
  resolvePostAuthRedirect,
} from "@/features/auth/utils/auth.utils";

function LoginFormInner() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawReturnTo = searchParams.get("returnTo");
  const [formError, setFormError] = React.useState<string | null>(null);
  const submitLockRef = React.useRef(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleAuthSuccess = (user: AuthUser) => {
    setFormError(null);
    toast.success("Welcome back to CareSync.");
    const destination = resolvePostAuthRedirect(user.role, rawReturnTo);
    router.replace(destination);
  };

  const onSubmit = async (values: LoginFormValues) => {
    if (submitLockRef.current) {
      return;
    }

    submitLockRef.current = true;
    setFormError(null);

    try {
      const user = await login({
        email: values.email.trim(),
        password: values.password,
      });
      handleAuthSuccess(user);
    } catch (error) {
      setFormError(mapAuthErrorMessage(error, "login"));
    } finally {
      submitLockRef.current = false;
    }
  };

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    if (submitLockRef.current) {
      event.preventDefault();
      return;
    }

    void handleSubmit(onSubmit)(event);
  };

  const safeReturnTo = getSafeReturnToPath(rawReturnTo);
  const registerHref = safeReturnTo
    ? `${AUTH_ROUTES.REGISTER}?returnTo=${encodeURIComponent(safeReturnTo)}`
    : AUTH_ROUTES.REGISTER;

  return (
    <div className="space-y-6">
      {formError ? (
        <div
          role="alert"
          aria-live="assertive"
          className="flex items-start gap-2.5 rounded-xl border border-destructive-border bg-destructive-subtle px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{formError}</p>
        </div>
      ) : null}

      <form
        noValidate
        onSubmit={handleFormSubmit}
        className="space-y-4"
        aria-label="Sign in form"
      >
        <div className="space-y-1.5">
          <Label htmlFor="login-email" className="text-sm font-medium">
            Email address
          </Label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.email) || undefined}
              aria-describedby={errors.email ? "login-email-error" : undefined}
              className="h-12 pl-10 text-base md:text-sm"
              {...register("email")}
            />
          </div>
          {errors.email ? (
            <p
              id="login-email-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="login-password" className="text-sm font-medium">
            Password
          </Label>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="Enter your password"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.password) || undefined}
            aria-describedby={
              errors.password ? "login-password-error" : undefined
            }
            {...register("password")}
          />
          {errors.password ? (
            <p
              id="login-password-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          size="lg"
          loading={isSubmitting}
          disabled={isSubmitting}
          className="mt-2 h-12 w-full text-sm font-semibold"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <div className="relative flex items-center gap-3 py-1">
        <Separator className="flex-1" />
        <span className="text-xs font-medium text-muted-foreground">
          Or continue with
        </span>
        <Separator className="flex-1" />
      </div>

      <GoogleLoginButton
        mode="login"
        disabled={isSubmitting}
        onSuccess={handleAuthSuccess}
        onError={(message) => setFormError(message)}
      />

      <p className="pt-1 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href={registerHref}
          className="font-semibold text-primary underline-offset-4 transition-colors hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export function LoginForm() {
  return (
    <React.Suspense fallback={null}>
      <LoginFormInner />
    </React.Suspense>
  );
}
