"use client";

import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { contactService } from "@/features/contact/services/contact.service";
import type {
  CreateSupportTicketPayload,
  SupportTicketConfirmation,
} from "@/features/contact/types/contact.types";
import { isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

function generateClientIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `cs-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function resolveContactErrorMessage(error: unknown): string {
  if (isApiClientError(error)) {
    if (error.status === 429) {
      return "Too many requests have been submitted. Please wait a moment before trying again.";
    }
    if (error.status === 503) {
      return "The support service is temporarily unavailable. Please try again later.";
    }
    if (error.status === 400 || error.status === 422) {
      return (
        error.message ||
        "Please check the highlighted fields and try submitting again."
      );
    }
    if (error.code === "ECONNABORTED" || error.status === 408) {
      return "The request timed out. Please wait a moment before trying again to avoid duplicate submissions.";
    }
    if (error.isNetworkError || error.status === 0) {
      return "We couldn't connect to the support service. Please check your connection and try again.";
    }
    if (error.status >= 500) {
      return "We couldn't submit your request right now. Your message is still available in the form.";
    }
  }

  return "We couldn't submit your request right now. Your message is still available in the form.";
}

export function useSubmitTicket() {
  const inFlightRef = React.useRef(false);
  const activeIdempotencyKeyRef = React.useRef<string | null>(null);
  const isDemoPreview = isDevelopmentDemoModeEnabled();

  const mutation = useMutation<
    SupportTicketConfirmation,
    unknown,
    CreateSupportTicketPayload
  >({
    // Never auto-retry non-idempotent POST ticket submissions
    retry: false,
    mutationFn: async (payload) => {
      if (isDemoPreview) {
        await new Promise((resolve) => setTimeout(resolve, 450));
        return {
          ticketId: `CS-PREVIEW-${Math.floor(10000 + Math.random() * 89999)}`,
          status: "Open",
          createdAt: new Date().toISOString(),
          isDemoPreview: true,
        };
      }

      const key =
        payload.idempotencyKey ??
        activeIdempotencyKeyRef.current ??
        generateClientIdempotencyKey();
      activeIdempotencyKeyRef.current = key;

      return contactService.submitTicket({
        ...payload,
        idempotencyKey: key,
      });
    },
    onSuccess: (confirmation) => {
      // Fresh idempotency key for the next separate ticket submission
      activeIdempotencyKeyRef.current = null;
      toast.success(
        confirmation.isDemoPreview
          ? "Development preview ticket generated (not delivered to backend)."
          : "Support request submitted successfully.",
        { id: "contact-ticket-success" }
      );
    },
    onError: (error) => {
      toast.error(resolveContactErrorMessage(error), {
        id: "contact-ticket-error",
      });
    },
    onSettled: () => {
      inFlightRef.current = false;
    },
  });

  const submitTicket = React.useCallback(
    async (
      payload: CreateSupportTicketPayload
    ): Promise<SupportTicketConfirmation | null> => {
      if (inFlightRef.current) {
        return null;
      }

      inFlightRef.current = true;
      try {
        return await mutation.mutateAsync(payload);
      } catch {
        return null;
      }
    },
    [mutation]
  );

  const resetSubmission = React.useCallback(() => {
    activeIdempotencyKeyRef.current = null;
    mutation.reset();
  }, [mutation]);

  return {
    ...mutation,
    submitTicket,
    resetSubmission,
    isDemoPreview,
  };
}
