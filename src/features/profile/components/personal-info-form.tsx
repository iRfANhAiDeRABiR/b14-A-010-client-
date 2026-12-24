"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail, Phone, Save, Shield, UserRound } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getDashboardWorkspace } from "@/constants/dashboard-navigation";
import { useUpdateProfile } from "@/features/profile/hooks/use-update-profile";
import {
  personalInfoSchema,
  PROFILE_FIELD_LIMITS,
  type PersonalInfoFormValues,
} from "@/features/profile/schemas/profile.schema";
import type { UserProfile } from "@/features/profile/types/profile.types";
import { cn } from "@/lib/utils";

export interface PersonalInfoFormProps {
  profile: UserProfile;
}

export function PersonalInfoForm({ profile }: PersonalInfoFormProps) {
  const [discardDialogOpen, setDiscardDialogOpen] = React.useState(false);
  const { mutateAsync: updateProfile, isPending } = useUpdateProfile();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<PersonalInfoFormValues>({
    resolver: zodResolver(personalInfoSchema),
    mode: "onTouched",
    defaultValues: {
      name: profile.name ?? "",
      phone: profile.phone ?? "",
      bio: profile.bio ?? "",
    },
  });

  // Sync confirmed server updates ONLY when the user has no unsaved dirty edits
  React.useEffect(() => {
    if (!isDirty) {
      reset({
        name: profile.name ?? "",
        phone: profile.phone ?? "",
        bio: profile.bio ?? "",
      });
    }
  }, [isDirty, profile.bio, profile.name, profile.phone, reset]);

  const bioValue = useWatch({ control, name: "bio" }) ?? "";
  const bioLength = bioValue.trim().length;
  const isBioOverLimit = bioLength > PROFILE_FIELD_LIMITS.BIO_MAX;

  const roleLabel = getDashboardWorkspace(profile.role).roleLabel;

  const onValidSubmit = async (values: PersonalInfoFormValues) => {
    try {
      const updated = await updateProfile({
        name: values.name.trim(),
        phone: values.phone.trim(),
        bio: values.bio.trim(),
      });

      reset({
        name: updated.name ?? values.name.trim(),
        phone: updated.phone ?? values.phone.trim(),
        bio: updated.bio ?? values.bio.trim(),
      });
    } catch {
      // Preserve unsaved dirty edits cleanly on request failure
    }
  };

  const handleCancelClick = () => {
    if (isDirty) {
      setDiscardDialogOpen(true);
      return;
    }
    reset({
      name: profile.name ?? "",
      phone: profile.phone ?? "",
      bio: profile.bio ?? "",
    });
  };

  const handleConfirmDiscard = () => {
    reset({
      name: profile.name ?? "",
      phone: profile.phone ?? "",
      bio: profile.bio ?? "",
    });
    setDiscardDialogOpen(false);
  };

  return (
    <DashboardSection
      title="Personal Information"
      description="Update your display name, contact phone number, and personal biography."
    >
      <form
        noValidate
        onSubmit={(event) => {
          void handleSubmit(onValidSubmit)(event);
        }}
        className="space-y-5"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Full Name */}
          <div className="space-y-2">
            <Label htmlFor="profile-full-name">
              Full Name <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <UserRound
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="profile-full-name"
                type="text"
                autoComplete="name"
                disabled={isPending}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={
                  errors.name ? "profile-name-error" : undefined
                }
                className="h-11 pl-10"
                {...register("name")}
              />
            </div>
            {errors.name ? (
              <p
                id="profile-name-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.name.message}
              </p>
            ) : null}
          </div>

          {/* Phone Number */}
          <div className="space-y-2">
            <Label htmlFor="profile-phone">Phone Number</Label>
            <div className="relative">
              <Phone
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="profile-phone"
                type="tel"
                autoComplete="tel"
                placeholder="+880 1712-345678"
                disabled={isPending}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={
                  errors.phone ? "profile-phone-error" : "profile-phone-hint"
                }
                className="h-11 pl-10"
                {...register("phone")}
              />
            </div>
            {errors.phone ? (
              <p
                id="profile-phone-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.phone.message}
              </p>
            ) : (
              <p id="profile-phone-hint" className="text-[11px] text-muted-foreground">
                Bangladesh or international format (e.g., +880 1712-345678).
              </p>
            )}
          </div>
        </div>

        {/* Read-only Email & Role */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-email-readonly">Email Address</Label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="profile-email-readonly"
                type="email"
                value={profile.email}
                readOnly
                disabled
                className="h-11 pl-10 opacity-80"
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Email changes require verified account confirmation.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-role-readonly">Account Role</Label>
            <div className="relative">
              <Shield
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="profile-role-readonly"
                type="text"
                value={roleLabel}
                readOnly
                disabled
                className="h-11 pl-10 opacity-80"
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Account roles are managed securely by CareSync.
            </p>
          </div>
        </div>

        {/* Biography */}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <Label htmlFor="profile-bio">Biography</Label>
            <span
              className={cn(
                "text-xs font-medium",
                isBioOverLimit ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {bioLength} / {PROFILE_FIELD_LIMITS.BIO_MAX}
            </span>
          </div>

          <Textarea
            id="profile-bio"
            rows={4}
            placeholder="Share a short note about yourself."
            disabled={isPending}
            aria-invalid={Boolean(errors.bio)}
            aria-describedby={errors.bio ? "profile-bio-error" : undefined}
            className="min-h-[120px] resize-y"
            {...register("bio")}
          />

          {errors.bio ? (
            <p
              id="profile-bio-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.bio.message}
            </p>
          ) : null}
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isPending || !isDirty}
            onClick={handleCancelClick}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={isPending || !isDirty}
            className="min-w-[140px]"
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>Saving…</span>
              </>
            ) : (
              <>
                <Save className="size-4" aria-hidden="true" />
                <span>Save Changes</span>
              </>
            )}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={discardDialogOpen}
        onOpenChange={setDiscardDialogOpen}
        title="Discard unsaved profile changes?"
        description="Your recent edits to your personal information have not been saved yet. Discarding will restore your last saved details."
        confirmLabel="Discard Changes"
        cancelLabel="Keep Editing"
        variant="destructive"
        onConfirm={handleConfirmDiscard}
      />
    </DashboardSection>
  );
}
