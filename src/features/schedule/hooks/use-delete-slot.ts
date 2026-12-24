"use client";

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { deleteDemoOperatorSlot } from "@/features/schedule/fixtures/demo-schedule";
import { OPERATOR_SCHEDULE_QUERY_KEYS } from "@/features/schedule/hooks/use-operator-slots";
import { slotService } from "@/features/schedule/services/slot.service";
import { isApiClientError } from "@/lib/api";
import { isDevelopmentDemoModeEnabled } from "@/lib/env";

export interface DeleteSlotVariables {
  slotId: string;
}

export function useDeleteSlot() {
  const queryClient = useQueryClient();
  const inFlightRef = React.useRef(false);

  return useMutation<void, unknown, DeleteSlotVariables>({
    retry: false,
    mutationFn: async ({ slotId }) => {
      if (inFlightRef.current) {
        return Promise.reject(new Error("DUPLICATE_DELETE_BLOCKED"));
      }
      inFlightRef.current = true;
      try {
        if (isDevelopmentDemoModeEnabled()) {
          deleteDemoOperatorSlot(slotId);
          return;
        }

        await slotService.deleteSlot(slotId);
      } finally {
        inFlightRef.current = false;
      }
    },
    onSuccess: () => {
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

      toast.success("Consultation slot removed successfully.", {
        id: "operator-slot-delete-success",
      });
    },
    onError: (error) => {
      if (error instanceof Error && error.message === "DUPLICATE_DELETE_BLOCKED") {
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
            "This appointment has already been reserved or booked and cannot be removed.",
          { id: "operator-slot-delete-conflict" }
        );
        return;
      }

      const message = isApiClientError(error)
        ? error.message
        : "Unable to delete this consultation slot right now.";
      toast.error(message, { id: "operator-slot-delete-error" });
    },
  });
}
