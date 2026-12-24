"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Link2, Mail, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { AUTH_ROUTES } from "@/constants/routes";
import { GoogleLoginButton } from "@/features/auth/components/google-login-button";
import { PasswordInput } from "@/features/auth/components/password-input";
import { PasswordRequirements } from "@/features/auth/components/password-requirements";
import { ProfileImagePreview } from "@/features/auth/components/profile-image-preview";
import { RoleSelector } from "@/features/auth/components/role-selector";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/features/auth/schemas/auth.schema";
import type { AuthUser } from "@/features/auth/types/auth.types";
import {
  getSafeReturnToPath,
  mapAuthErrorMessage,
  resolvePostAuthRedirect,
} from "@/features/auth/utils/auth.utils";

function RegisterFormInner() {
  const { register: registerAccount } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawReturnTo = searchParams.get("returnTo");
  const [formError, setFormError] = React.useState<string | null>(null);
  const submitLockRef = React.useRef(false);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "patient",
      name: "",
      email: "",
      profileImage: "",
      password: "",
      confirmPassword: "",
    },
  });

  const watchedRole = useWatch({ control, name: "role" });
  const watchedName = useWatch({ control, name: "name" });
  const watchedProfileImage = useWatch({ control, name: "profileImage" });
  const watchedPassword = useWatch({ control, name: "password" });

  const handleAuthSuccess = (user: AuthUser) => {
    setFormError(null);
    toast.success("Your CareSync account has been created successfully.");
    const destination = resolvePostAuthRedirect(user.role, rawReturnTo);
    router.replace(destination);
  };

  const onSubmit = async (values: RegisterFormValues) => {
    if (submitLockRef.current) {
      return;
    }

    submitLockRef.current = true;
    setFormError(null);

    try {
      const user = await registerAccount({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        role: values.role,
        profileImage: values.profileImage.trim(),
      });
      handleAuthSuccess(user);
    } catch (error) {
      setFormError(mapAuthErrorMessage(error, "register"));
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
  const loginHref = safeReturnTo
    ? `${AUTH_ROUTES.LOGIN}?returnTo=${encodeURIComponent(safeReturnTo)}`
    : AUTH_ROUTES.LOGIN;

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
        aria-label="Create account form"
      >
        <div className="space-y-2">
          <Label className="text-sm font-medium">I am joining as</Label>
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <RoleSelector
                value={field.value}
                onChange={field.onChange}
                disabled={isSubmitting}
                error={errors.role?.message}
              />
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="register-name" className="text-sm font-medium">
            Full name
          </Label>
          <div className="relative">
            <UserRound
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="register-name"
              type="text"
              autoComplete="name"
              placeholder="Dr. Farhana Rahman or Tariq Hasan"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.name) || undefined}
              aria-describedby={errors.name ? "register-name-error" : undefined}
              className="h-12 pl-10 text-base md:text-sm"
              {...register("name")}
            />
          </div>
          {errors.name ? (
            <p
              id="register-name-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.name.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="register-email" className="text-sm font-medium">
            Email address
          </Label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.email) || undefined}
              aria-describedby={
                errors.email ? "register-email-error" : undefined
              }
              className="h-12 pl-10 text-base md:text-sm"
              {...register("email")}
            />
          </div>
          {errors.email ? (
            <p
              id="register-email-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-profile-image" className="text-sm font-medium">
            Profile image URL
          </Label>
          <div className="relative">
            <Link2
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="register-profile-image"
              type="url"
              inputMode="url"
              placeholder="https://example.com/profile-photo.jpg"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.profileImage) || undefined}
              aria-describedby={
                errors.profileImage ? "register-image-error" : undefined
              }
              className="h-12 pl-10 text-base md:text-sm"
              {...register("profileImage")}
            />
          </div>
          {errors.profileImage ? (
            <p
              id="register-image-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.profileImage.message}
            </p>
          ) : null}

          <ProfileImagePreview
            url={watchedProfileImage ?? ""}
            name={watchedName}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-password" className="text-sm font-medium">
            Password
          </Label>
          <PasswordInput
            id="register-password"
            autoComplete="new-password"
            placeholder="Create a password"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.password) || undefined}
            aria-describedby={
              errors.password
                ? "register-password-error register-password-requirements"
                : "register-password-requirements"
            }
            {...register("password")}
          />
          {errors.password ? (
            <p
              id="register-password-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.password.message}
            </p>
          ) : null}

          <PasswordRequirements
            id="register-password-requirements"
            password={watchedPassword ?? ""}
            showValidationErrors={Boolean(errors.password || isSubmitted)}
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="register-confirm-password"
            className="text-sm font-medium"
          >
            Confirm password
          </Label>
          <PasswordInput
            id="register-confirm-password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.confirmPassword) || undefined}
            aria-describedby={
              errors.confirmPassword
                ? "register-confirm-password-error"
                : undefined
            }
            {...register("confirmPassword")}
          />
          {errors.confirmPassword ? (
            <p
              id="register-confirm-password-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.confirmPassword.message}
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
          {isSubmitting ? "Creating account..." : "Create account"}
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
        mode="register"
        selectedRole={watchedRole}
        disabled={isSubmitting}
        onSuccess={handleAuthSuccess}
        onError={(message) => setFormError(message)}
      />

      <p className="pt-1 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={loginHref}
          className="font-semibold text-primary underline-offset-4 transition-colors hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export function RegisterForm() {
  return (
    <React.Suspense fallback={null}>
      <RegisterFormInner />
    </React.Suspense>
  );
}
