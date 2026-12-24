"use client";

import * as React from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PrescriptionFormValues } from "@/features/prescriptions/schemas/prescription.schema";

export interface MedicineRowProps {
  index: number;
  register: UseFormRegister<PrescriptionFormValues>;
  errors?: FieldErrors<PrescriptionFormValues["medicines"][number]>;
  disabled?: boolean;
  onRemove: () => void;
}

export function MedicineRow({
  index,
  register,
  errors,
  disabled = false,
  onRemove,
}: MedicineRowProps) {
  const baseId = React.useId();

  const nameId = `${baseId}-name`;
  const strengthId = `${baseId}-strength`;
  const doseId = `${baseId}-dose`;
  const frequencyId = `${baseId}-frequency`;
  const durationId = `${baseId}-duration`;
  const routeId = `${baseId}-route`;
  const instructionsId = `${baseId}-instructions`;

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-2xs">
      <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-2.5">
        <span className="font-heading text-xs font-semibold tracking-wide text-foreground uppercase">
          Medication Entry {index + 1}
        </span>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled}
          onClick={onRemove}
          aria-label={`Remove medication entry ${index + 1}`}
          className="h-7 gap-1 px-2 text-xs text-destructive hover:bg-destructive-subtle/40 hover:text-destructive"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          <span>Remove Medicine</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="space-y-1.5 sm:col-span-2 lg:col-span-2">
          <Label htmlFor={nameId} className="text-xs font-medium">
            Medicine Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id={nameId}
            disabled={disabled}
            placeholder="Enter medicine name"
            aria-invalid={Boolean(errors?.name)}
            {...register(`medicines.${index}.name`)}
          />
          {errors?.name?.message ? (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5 lg:col-span-1">
          <Label htmlFor={strengthId} className="text-xs font-medium">
            Strength
          </Label>
          <Input
            id={strengthId}
            disabled={disabled}
            placeholder="Enter strength"
            {...register(`medicines.${index}.strength`)}
          />
        </div>

        <div className="space-y-1.5 lg:col-span-1">
          <Label htmlFor={doseId} className="text-xs font-medium">
            Dose
          </Label>
          <Input
            id={doseId}
            disabled={disabled}
            placeholder="Enter doctor-specified dose"
            {...register(`medicines.${index}.dose`)}
          />
        </div>

        <div className="space-y-1.5 lg:col-span-1">
          <Label htmlFor={frequencyId} className="text-xs font-medium">
            Frequency
          </Label>
          <Input
            id={frequencyId}
            disabled={disabled}
            placeholder="Enter frequency"
            {...register(`medicines.${index}.frequency`)}
          />
        </div>

        <div className="space-y-1.5 lg:col-span-1">
          <Label htmlFor={durationId} className="text-xs font-medium">
            Duration
          </Label>
          <Input
            id={durationId}
            disabled={disabled}
            placeholder="Enter duration"
            {...register(`medicines.${index}.duration`)}
          />
        </div>

        <div className="space-y-1.5 sm:col-span-1 lg:col-span-2">
          <Label htmlFor={routeId} className="text-xs font-medium">
            Route
          </Label>
          <Input
            id={routeId}
            disabled={disabled}
            placeholder="Enter route"
            {...register(`medicines.${index}.route`)}
          />
        </div>

        <div className="space-y-1.5 sm:col-span-1 lg:col-span-4">
          <Label htmlFor={instructionsId} className="text-xs font-medium">
            Instructions
          </Label>
          <Input
            id={instructionsId}
            disabled={disabled}
            placeholder="Enter instructions"
            {...register(`medicines.${index}.instructions`)}
          />
        </div>
      </div>
    </div>
  );
}
