"use client";

import type {
  FieldArrayWithId,
  FieldErrors,
  UseFormRegister,
} from "react-hook-form";
import { Pill, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MedicineRow } from "@/features/prescriptions/components/medicine-row";
import type { PrescriptionFormValues } from "@/features/prescriptions/schemas/prescription.schema";

export interface MedicineFieldsProps {
  fields: FieldArrayWithId<PrescriptionFormValues, "medicines", "id">[];
  register: UseFormRegister<PrescriptionFormValues>;
  errors?: FieldErrors<PrescriptionFormValues>["medicines"];
  disabled?: boolean;
  onAdd: () => void;
  onRemove: (index: number) => void;
}

export function MedicineFields({
  fields,
  register,
  errors,
  disabled = false,
  onAdd,
  onRemove,
}: MedicineFieldsProps) {
  return (
    <section
      aria-label="Medication entries"
      className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h3 className="flex items-center gap-2 font-heading text-sm font-semibold text-foreground">
            <Pill className="size-4 text-primary" aria-hidden="true" />
            <span>Medications ({fields.length})</span>
          </h3>
          <p className="text-xs text-muted-foreground">
            Enter doctor-specified medication entries. Leave empty if issuing non-medication instructions only.
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={disabled}
          onClick={onAdd}
          aria-label="Add another medication entry"
          className="gap-1.5"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Add Medicine</span>
        </Button>
      </div>

      {fields.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/20 p-5 text-center text-xs text-muted-foreground">
          No medication entries added yet. Select Add Medicine to specify medication details.
        </div>
      ) : (
        <div className="space-y-3">
          {fields.map((field, index) => (
            <MedicineRow
              key={field.id}
              index={index}
              register={register}
              errors={Array.isArray(errors) ? errors[index] : undefined}
              disabled={disabled}
              onRemove={() => onRemove(index)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
