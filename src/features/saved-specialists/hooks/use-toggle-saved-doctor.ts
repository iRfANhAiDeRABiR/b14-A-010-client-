"use client";

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { isUnauthenticatedError } from "@/features/auth/utils/auth.utils";
import type { PublicDoctor } from "@/features/doctors/types/doctor.types";
import {
  SAVED_SPECIALISTS_ROOT_KEY,
  savedSpecialistsQueryKey,
} from "@/features/saved-specialists/hooks/use-saved-doctors";
import { savedDoctorService } from "@/features/saved-specialists/services/saved-doctor.service";
import type {
  SavedSpecialistRecord,
  ToggleSavedSpecialistData,
} from "@/features/saved-specialists/types/saved-specialist.types";

interface ToggleSavedVariables {
  doctor: PublicDoctor;
  nextSaved: boolean;
}

interface ToggleSavedContext {
  userId: string;
  doctorId: string;
  wasSaved: boolean;
  previousRecord: SavedSpecialistRecord | undefined;
  sequence: number;
}

// Track per-doctor sequence counters across component instances to guard rapid/concurrent saves
const sequenceByDoctor = new Map<string, number>();

export function useToggleSavedDoctor() {
  const queryClient = useQueryClient();
  const { user, isAuthenticated, role } = useAuth();
  const userId = user?.id ?? "";
  const [pendingDoctorIds, setPendingDoctorIds] = React.useState<Set<string>>(
    () => new Set()
  );
  const inFlightRef = React.useRef<Set<string>>(new Set());

  const mutation = useMutation<
    ToggleSavedSpecialistData,
    unknown,
    ToggleSavedVariables,
    ToggleSavedContext
  >({
    mutationFn: async ({ doctor, nextSaved }) => {
      if (nextSaved) {
        return savedDoctorService.saveSpecialist(doctor.id);
      }
      return savedDoctorService.removeSavedSpecialist(doctor.id);
    },
    onMutate: async ({ doctor, nextSaved }) => {
      const userId = user?.id ?? "";
      const queryKey = savedSpecialistsQueryKey(userId);
      const seqKey = `${userId}:${doctor.id}`;
      const sequence = (sequenceByDoctor.get(seqKey) ?? 0) + 1;
      sequenceByDoctor.set(seqKey, sequence);

      await queryClient.cancelQueries({ queryKey });

      const currentList =
        queryClient.getQueryData<SavedSpecialistRecord[]>(queryKey) ?? [];
      const previousRecord = currentList.find((item) => item.id === doctor.id);
      const wasSaved = Boolean(previousRecord);

      // Optimistically update ONLY the targeted specialist, keeping other concurrent saves intact
      queryClient.setQueryData<SavedSpecialistRecord[]>(queryKey, (old = []) => {
        if (nextSaved) {
          if (old.some((item) => item.id === doctor.id)) {
            return old;
          }
          return [
            { ...doctor, savedAt: new Date().toISOString() },
            ...old,
          ];
        }
        return old.filter((item) => item.id !== doctor.id);
      });

      return {
        userId,
        doctorId: doctor.id,
        wasSaved,
        previousRecord,
        sequence,
      };
    },
    onSuccess: (result, { doctor }, context) => {
      if (!context) {
        return;
      }

      const seqKey = `${context.userId}:${context.doctorId}`;
      if (sequenceByDoctor.get(seqKey) !== context.sequence) {
        // Ignore stale out-of-order response when a newer action exists
        return;
      }

      const queryKey = savedSpecialistsQueryKey(context.userId);
      queryClient.setQueryData<SavedSpecialistRecord[]>(queryKey, (old = []) => {
        if (result.saved) {
          if (old.some((item) => item.id === doctor.id)) {
            return old;
          }
          return [{ ...doctor, savedAt: new Date().toISOString() }, ...old];
        }
        return old.filter((item) => item.id !== doctor.id);
      });

      toast.success(
        result.saved
          ? "Specialist saved successfully."
          : "Specialist removed from your saved list.",
        { id: `saved-specialist-${doctor.id}` }
      );
    },
    onError: (error, _variables, context) => {
      if (isUnauthenticatedError(error)) {
        queryClient.removeQueries({ queryKey: SAVED_SPECIALISTS_ROOT_KEY });
        toast.info("Your session has expired. Please sign in again.", {
          id: "saved-specialist-auth-expired",
        });
        return;
      }

      if (context) {
        const seqKey = `${context.userId}:${context.doctorId}`;
        if (sequenceByDoctor.get(seqKey) === context.sequence) {
          const queryKey = savedSpecialistsQueryKey(context.userId);
          // Roll back ONLY the failed specialist while preserving unrelated concurrent updates
          queryClient.setQueryData<SavedSpecialistRecord[]>(
            queryKey,
            (old = []) => {
              if (context.wasSaved) {
                if (old.some((item) => item.id === context.doctorId)) {
                  return old;
                }
                return context.previousRecord
                  ? [context.previousRecord, ...old]
                  : old;
              }
              return old.filter((item) => item.id !== context.doctorId);
            }
          );
        }
      }

      toast.error(
        "Unable to update your saved specialists. Please try again.",
        { id: "saved-specialist-error" }
      );
    },
    onSettled: (_data, _error, { doctor }) => {
      inFlightRef.current.delete(doctor.id);
      setPendingDoctorIds((prev) => {
        if (!prev.has(doctor.id)) {
          return prev;
        }
        const next = new Set(prev);
        next.delete(doctor.id);
        return next;
      });
    },
  });

  const toggleSavedDoctor = React.useCallback(
    (doctor: PublicDoctor) => {
      if (!isAuthenticated || role !== "patient" || !userId) {
        return;
      }

      if (inFlightRef.current.has(doctor.id)) {
        return;
      }

      const queryKey = savedSpecialistsQueryKey(userId);
      const currentList =
        queryClient.getQueryData<SavedSpecialistRecord[]>(queryKey) ?? [];
      const currentlySaved = currentList.some((item) => item.id === doctor.id);

      inFlightRef.current.add(doctor.id);
      setPendingDoctorIds((prev) => {
        const next = new Set(prev);
        next.add(doctor.id);
        return next;
      });

      mutation.mutate({
        doctor,
        nextSaved: !currentlySaved,
      });
    },
    [isAuthenticated, mutation, queryClient, role, userId]
  );

  const isDoctorPending = React.useCallback(
    (doctorId: string) => pendingDoctorIds.has(doctorId),
    [pendingDoctorIds]
  );

  return {
    toggleSavedDoctor,
    isDoctorPending,
    isPending: mutation.isPending,
  };
}
