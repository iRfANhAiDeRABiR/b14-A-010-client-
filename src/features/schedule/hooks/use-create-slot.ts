"use client";

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { createDemoOperatorSlot } from "@/features/schedule/fixtures/demo-schedule";
import { OPERATOR_SCHEDULE_QUERY_KEYS } from "@/features/schedule/hooks/use-operator-slots";
import { slotService } from "@/features/schedule/services/slot.service";
import type {
  ConsultationSlot,
  CreateSlotPayload,
} from "@/features/schedule/types/slot.types";
import { isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export function useCreateSlot() {
  const queryClient = useQueryClient();
  const inFlightRef = React.useRef(false);

  return useMutation<ConsultationSlot, unknown, CreateSlotPayload>({
    retry: false,
    mutationFn: async (payload) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_CREATE_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return createDemoOperatorSlot(payload);
        }

        return await slotService.createSlot(payload);
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (created) => {
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_SCHEDULE_QUERY_KEYS.slotsRoot,
      });
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_SCHEDULE_QUERY_KEYS.summaryRoot,
      });
      void queryClient.invalidateQueries({
        queryKey: ["doctor-availability"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["doctor-availability-summary"],
      });
      if (created.doctorId) {
        void queryClient.invalidateQueries({
          queryKey: ["doctor", created.doctorId],
        });
      }

      toast.success("Consultation slot created successfully.", {
        id: "operator-slot-create-success",
      });
    },
    onError: (error) => {
      if (error instanceof Error && error.message === "DUPLICATE_CREATE_BLOCKED") {
        return;
      }

      if (isApiClientError(error) && error.status === 409) {
        void queryClient.invalidateQueries({
          queryKey: OPERATOR_SCHEDULE_QUERY_KEYS.slotsRoot,
        });
        void queryClient.invalidateQueries({
          queryKey: OPERATOR_SCHEDULE_QUERY_KEYS.summaryRoot,
        });
        toast.error(
          error.message ||
            "This consultation time is no longer available. Please select a different time.",
          { id: "operator-slot-create-conflict" }
        );
        return;
      }

      const message = isApiClientError(error)
        ? error.message
        : "Unable to create consultation slot right now. Please try again.";
      toast.error(message, { id: "operator-slot-create-error" });
    },
  });
}
