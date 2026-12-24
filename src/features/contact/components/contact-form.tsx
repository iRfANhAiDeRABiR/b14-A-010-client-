"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Loader2,
  Mail,
  Send,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { TicketSuccess } from "@/features/contact/components/ticket-success";
import {
  OTHER_SUBJECT_SLUG,
  resolveSupportTopicSlug,
  SUPPORT_TOPIC_OPTIONS,
} from "@/features/contact/constants/support-topics";
import {
  resolveContactErrorMessage,
  useSubmitTicket,
} from "@/features/contact/hooks/use-submit-ticket";
import {
  CONTACT_FIELD_LIMITS,
  contactFormSchema,
  resolveSubmittedSubject,
  type ContactFormSchemaValues,
} from "@/features/contact/schemas/contact.schema";
import { isApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";

export function ContactForm() {
  const searchParams = useSearchParams();
  const rawSubjectParam = searchParams.get("subject");
  const urlTopicSlug = React.useMemo(
    () => resolveSupportTopicSlug(rawSubjectParam),
    [rawSubjectParam]
  );

  const { user, isAuthenticated } = useAuth();
  const {
    submitTicket,
    resetSubmission,
    data: confirmation,
    isPending,
    isError,
    error,
    isDemoPreview,
  } = useSubmitTicket();

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, dirtyFields },
  } = useForm<ContactFormSchemaValues>({
    resolver: zodResolver(contactFormSchema),
    mode: "onTouched",
    shouldFocusError: true,
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      subjectCategory: urlTopicSlug,
      customSubject: "",
      message: "",
    },
  });

  // Auth-aware prefilling: fills name & email when authenticated session resolves,
  // while strictly preserving any fields the visitor has already edited manually.
  React.useEffect(() => {
    if (!isAuthenticated || !user) {
      return;
    }

    if (user.name && !dirtyFields.name) {
      setValue("name", user.name, { shouldDirty: false, shouldValidate: false });
    }

    if (user.email && !dirtyFields.email) {
      setValue("email", user.email, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [isAuthenticated, user, dirtyFields.name, dirtyFields.email, setValue]);

  // Preselect supported URL ?subject= topic when query changes without clobbering edits
  React.useEffect(() => {
    if (urlTopicSlug && !dirtyFields.subjectCategory) {
      setValue("subjectCategory", urlTopicSlug, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [urlTopicSlug, dirtyFields.subjectCategory, setValue]);

  const [selectedSubjectCategory, watchedMessage] = useWatch({
    control,
    name: ["subjectCategory", "message"],
  });
  const messageValue = watchedMessage ?? "";
  const messageCharCount = messageValue.trim().length;
  const isNearLimit = messageCharCount > CONTACT_FIELD_LIMITS.MESSAGE_MAX * 0.9;
  const isOverLimit = messageCharCount > CONTACT_FIELD_LIMITS.MESSAGE_MAX;

  const onValidSubmit = async (values: ContactFormSchemaValues) => {
    const resolvedSubject = resolveSubmittedSubject(values);
    const result = await submitTicket({
      name: values.name.trim(),
      email: values.email.trim(),
      subject: resolvedSubject,
      message: values.message.trim(),
    });

    if (result) {
      reset({
        name: isAuthenticated && user?.name ? user.name : "",
        email: isAuthenticated && user?.email ? user.email : "",
        subjectCategory: urlTopicSlug,
        customSubject: "",
        message: "",
      });
    }
  };

  // Map backend 400/422 field-level validation errors onto inputs when present
  React.useEffect(() => {
    if (!isError || !isApiClientError(error) || !error.errors) {
      return;
    }

    if (Array.isArray(error.errors)) {
      for (const item of error.errors) {
        if (
          item.field === "name" ||
          item.field === "email" ||
          item.field === "message"
        ) {
          setError(item.field, { type: "server", message: item.message });
        } else if (item.field === "subject") {
          setError(
            selectedSubjectCategory === OTHER_SUBJECT_SLUG
              ? "customSubject"
              : "subjectCategory",
            { type: "server", message: item.message }
          );
        }
      }
      return;
    }

    const fieldMap = error.errors;
    for (const [field, messages] of Object.entries(fieldMap)) {
      const firstMessage = messages?.[0];
      if (!firstMessage) continue;
      if (field === "name" || field === "email" || field === "message") {
        setError(field, { type: "server", message: firstMessage });
      } else if (field === "subject") {
        setError(
          selectedSubjectCategory === OTHER_SUBJECT_SLUG
            ? "customSubject"
            : "subjectCategory",
          { type: "server", message: firstMessage }
        );
      }
    }
  }, [error, isError, selectedSubjectCategory, setError]);

  if (confirmation) {
    return (
      <TicketSuccess
        confirmation={confirmation}
        onSendAnother={() => {
          resetSubmission();
        }}
      />
    );
  }

  return (
    <div
      id="contact-form"
      className="scroll-mt-24 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-8"
    >
      <div className="mb-6 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Send Us a Message
          </h2>

          {isDemoPreview ? (
            <Badge
              variant="outline"
              className="border-warning-border bg-warning-subtle text-warning"
            >
              Development Preview Mode
            </Badge>
          ) : null}
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">
          Submit a support ticket and receive a tracking reference once your
          request is recorded.
        </p>
      </div>

      {isError ? (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-destructive-border bg-destructive-subtle/60 p-4 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">{resolveContactErrorMessage(error)}</p>
        </div>
      ) : null}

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
            <Label htmlFor="contact-name">
              Full Name <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <UserRound
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="contact-name"
                type="text"
                autoComplete="name"
                placeholder="Enter your full name"
                disabled={isPending}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={
                  errors.name ? "contact-name-error" : undefined
                }
                className="h-12 pl-10"
                {...register("name")}
              />
            </div>
            {errors.name ? (
              <p
                id="contact-name-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.name.message}
              </p>
            ) : null}
          </div>

          {/* Email Address */}
          <div className="space-y-2">
            <Label htmlFor="contact-email">
              Email Address <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="contact-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                disabled={isPending}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "contact-email-error" : undefined
                }
                className="h-12 pl-10"
                {...register("email")}
              />
            </div>
            {errors.email ? (
              <p
                id="contact-email-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.email.message}
              </p>
            ) : null}
          </div>
        </div>

        {/* Subject Category */}
        <div className="space-y-2">
          <Label htmlFor="contact-subject">
            Subject <span className="text-destructive">*</span>
          </Label>
          <Controller
            name="subjectCategory"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value || undefined}
                onValueChange={field.onChange}
                disabled={isPending}
              >
                <SelectTrigger
                  id="contact-subject"
                  aria-invalid={Boolean(errors.subjectCategory)}
                  aria-describedby={
                    errors.subjectCategory
                      ? "contact-subject-error"
                      : undefined
                  }
                  className="h-12 w-full data-[size=default]:h-12"
                >
                  <SelectValue placeholder="Select a support topic" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {SUPPORT_TOPIC_OPTIONS.map((topic) => (
                    <SelectItem key={topic.slug} value={topic.slug}>
                      {topic.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.subjectCategory ? (
            <p
              id="contact-subject-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.subjectCategory.message}
            </p>
          ) : null}
        </div>

        {/* Custom Subject when Other is selected */}
        {selectedSubjectCategory === OTHER_SUBJECT_SLUG ? (
          <div className="space-y-2">
            <Label htmlFor="contact-custom-subject">
              Specify Subject <span className="text-destructive">*</span>
            </Label>
            <Input
              id="contact-custom-subject"
              type="text"
              placeholder="Briefly summarize your support topic"
              disabled={isPending}
              maxLength={CONTACT_FIELD_LIMITS.SUBJECT_MAX}
              aria-invalid={Boolean(errors.customSubject)}
              aria-describedby={
                errors.customSubject
                  ? "contact-custom-subject-error"
                  : undefined
              }
              className="h-12"
              {...register("customSubject")}
            />
            {errors.customSubject ? (
              <p
                id="contact-custom-subject-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.customSubject.message}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Message */}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <Label htmlFor="contact-message">
              Message <span className="text-destructive">*</span>
            </Label>
            <span
              aria-live="polite"
              className={cn(
                "text-xs font-medium",
                isOverLimit
                  ? "text-destructive"
                  : isNearLimit
                    ? "text-warning"
                    : "text-muted-foreground"
              )}
            >
              {messageCharCount.toLocaleString("en-US")} /{" "}
              {CONTACT_FIELD_LIMITS.MESSAGE_MAX.toLocaleString("en-US")}
            </span>
          </div>

          <Textarea
            id="contact-message"
            rows={6}
            placeholder="Describe how we can help you."
            disabled={isPending}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={
              errors.message
                ? "contact-message-error contact-privacy-note"
                : "contact-privacy-note"
            }
            className="min-h-[168px] resize-y leading-relaxed"
            {...register("message")}
          />

          {errors.message ? (
            <p
              id="contact-message-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.message.message}
            </p>
          ) : null}
        </div>

        {/* Submit */}
        <div className="space-y-3 pt-1">
          <Button
            type="submit"
            size="lg"
            disabled={isPending}
            className="h-12 w-full text-sm font-semibold"
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>Submitting Support Ticket…</span>
              </>
            ) : (
              <>
                <Send className="size-4" aria-hidden="true" />
                <span>Submit Support Ticket</span>
              </>
            )}
          </Button>

          <p
            id="contact-privacy-note"
            className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
          >
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>
              Please do not include passwords, payment card details or private
              medical documents in your message.
            </span>
          </p>
        </div>
      </form>
    </div>
  );
}
