"use client";

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { updateDemoOperatorSlot } from "@/features/schedule/fixtures/demo-schedule";
import { OPERATOR_SCHEDULE_QUERY_KEYS } from "@/features/schedule/hooks/use-operator-slots";
import { slotService } from "@/features/schedule/services/slot.service";
import type {
  ConsultationSlot,
  UpdateSlotPayload,
} from "@/features/schedule/types/slot.types";
import { isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export interface UpdateSlotVariables {
  slotId: string;
  payload: UpdateSlotPayload;
}

export function useUpdateSlot() {
  const queryClient = useQueryClient();
  const inFlightRef = React.useRef(false);

  return useMutation<ConsultationSlot, unknown, UpdateSlotVariables>({
    retry: false,
    mutationFn: async ({ slotId, payload }) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_UPDATE_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          return updateDemoOperatorSlot(slotId, payload);
        }

        return await slotService.updateSlot(slotId, payload);
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_SCHEDULE_QUERY_KEYS.slotsRoot,
      });
      void queryClient.invalidateQueries({
        queryKey: OPERATOR_SCHEDULE_QUERY_KEYS.slotRoot,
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
      if (updated.doctorId) {
        void queryClient.invalidateQueries({
          queryKey: ["doctor", updated.doctorId],
        });
      }

      toast.success("Consultation slot updated successfully.", {
        id: "operator-slot-update-success",
      });
    },
    onError: (error) => {
      if (error instanceof Error && error.message === "DUPLICATE_UPDATE_BLOCKED") {
        return;
      }

      if (isApiClientError(error) && error.status === 409) {
        void queryClient.invalidateQueries({
          queryKey: OPERATOR_SCHEDULE_QUERY_KEYS.slotsRoot,
        });
        void queryClient.invalidateQueries({
          queryKey: OPERATOR_SCHEDULE_QUERY_KEYS.slotRoot,
        });
        void queryClient.invalidateQueries({
          queryKey: OPERATOR_SCHEDULE_QUERY_KEYS.summaryRoot,
        });
        toast.error(
          error.message ||
            "This consultation slot can no longer be edited or overlaps another time.",
          { id: "operator-slot-update-conflict" }
        );
        return;
      }

      const message = isApiClientError(error)
        ? error.message
        : "Unable to update this consultation slot right now.";
      toast.error(message, { id: "operator-slot-update-error" });
    },
  });
}
