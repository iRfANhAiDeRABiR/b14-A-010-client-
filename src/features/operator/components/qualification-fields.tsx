"use client";

import { useFieldArray, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { GraduationCap, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  OPERATOR_FIELD_LIMITS,
  type OperatorApplicationFormValues,
} from "@/features/operator/schemas/operator.schema";

export interface QualificationFieldsProps {
  control: Control<OperatorApplicationFormValues>;
  register: UseFormRegister<OperatorApplicationFormValues>;
  errors: FieldErrors<OperatorApplicationFormValues>;
  disabled?: boolean;
}

const CURRENT_YEAR = new Date().getFullYear();

export function QualificationFields({
  control,
  register,
  errors,
  disabled = false,
}: QualificationFieldsProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "qualifications",
  });

  const arrayRootError =
    typeof errors.qualifications?.message === "string"
      ? errors.qualifications.message
      : typeof errors.qualifications?.root?.message === "string"
        ? errors.qualifications.root.message
        : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-heading text-sm font-semibold text-foreground">
            Medical Degrees &amp; Postgraduate Qualifications
          </h3>
          <p className="text-xs text-muted-foreground">
            List your primary medical degree (e.g., MBBS) and specialist
            qualifications (e.g., FCPS, MD, MS).
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || fields.length >= 10}
          onClick={() =>
            append({
              degree: "",
              specialization: "",
              institution: "",
              year: CURRENT_YEAR - 5,
            })
          }
          className="gap-1.5"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Add Qualification</span>
        </Button>
      </div>

      {arrayRootError ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive-border bg-destructive-subtle px-3.5 py-2 text-xs font-medium text-destructive"
        >
          {arrayRootError}
        </p>
      ) : null}

      <div className="space-y-4">
        {fields.map((field, index) => {
          const entryErrors = errors.qualifications?.[index];

          return (
            <div
              key={field.id}
              className="rounded-xl border border-border bg-muted/20 p-4 sm:p-5"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <GraduationCap
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  <span>Qualification #{index + 1}</span>
                </div>

                {fields.length > 1 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={disabled}
                    onClick={() => remove(index)}
                    className="h-8 gap-1.5 px-2 text-xs text-destructive hover:bg-destructive-subtle hover:text-destructive"
                    aria-label={`Remove qualification ${index + 1}`}
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </Button>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor={`qualification-degree-${index}`}>
                    Degree Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id={`qualification-degree-${index}`}
                    placeholder="e.g., MBBS, FCPS, MD"
                    disabled={disabled}
                    aria-invalid={Boolean(entryErrors?.degree)}
                    {...register(`qualifications.${index}.degree`)}
                  />
                  {entryErrors?.degree ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {entryErrors.degree.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`qualification-spec-${index}`}>
                    Field / Specialization{" "}
                    <span className="text-xs font-normal text-muted-foreground">
                      (Optional)
                    </span>
                  </Label>
                  <Input
                    id={`qualification-spec-${index}`}
                    placeholder="e.g., Cardiology, Pediatrics"
                    disabled={disabled}
                    aria-invalid={Boolean(entryErrors?.specialization)}
                    {...register(`qualifications.${index}.specialization`)}
                  />
                  {entryErrors?.specialization ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {entryErrors.specialization.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`qualification-inst-${index}`}>
                    Institution / University{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id={`qualification-inst-${index}`}
                    placeholder="e.g., Dhaka Medical College"
                    disabled={disabled}
                    aria-invalid={Boolean(entryErrors?.institution)}
                    {...register(`qualifications.${index}.institution`)}
                  />
                  {entryErrors?.institution ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {entryErrors.institution.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`qualification-year-${index}`}>
                    Completion Year <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id={`qualification-year-${index}`}
                    type="number"
                    min={OPERATOR_FIELD_LIMITS.MIN_GRADUATION_YEAR}
                    max={CURRENT_YEAR}
                    placeholder="e.g., 2016"
                    disabled={disabled}
                    aria-invalid={Boolean(entryErrors?.year)}
                    {...register(`qualifications.${index}.year`, {
                      valueAsNumber: true,
                    })}
                  />
                  {entryErrors?.year ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {entryErrors.year.message}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
