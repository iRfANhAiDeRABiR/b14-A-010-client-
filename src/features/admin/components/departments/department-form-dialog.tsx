"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { resolveSafeDepartmentIconKey } from "@/constants/admin";
import { DepartmentIconPicker } from "@/features/admin/components/departments/department-icon-picker";
import {
  useCreateDepartment,
  useUpdateDepartment,
} from "@/features/admin/hooks/use-admin-departments";
import {
  departmentFormSchema,
  slugifyDepartmentName,
  type DepartmentFormValues,
} from "@/features/admin/schemas/admin.schema";
import type { AdminDepartment } from "@/features/admin/types/admin.types";
import { isApiClientError } from "@/lib/api";

export interface DepartmentFormDialogProps {
  open: boolean;
  department: AdminDepartment | null;
  onClose: () => void;
}

function DepartmentFormBody({
  department,
  onClose,
}: {
  department: AdminDepartment | null;
  onClose: () => void;
}) {
  const isEditMode = Boolean(department);
  const createMutation = useCreateDepartment();
  const updateMutation = useUpdateDepartment();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const [submitConflict, setSubmitConflict] = React.useState<string | null>(
    null
  );
  const slugManuallyEditedRef = React.useRef(isEditMode);

  const form = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentFormSchema),
    defaultValues: {
      name: department?.name ?? "",
      slug: department?.slug ?? "",
      description: department?.description ?? "",
      icon: resolveSafeDepartmentIconKey(department?.icon),
      isActive: department ? department.isActive !== false : true,
    },
  });

  const selectedIcon = useWatch({
    control: form.control,
    name: "icon",
  });

  const isActiveValue = useWatch({
    control: form.control,
    name: "isActive",
  });

  const nameField = form.register("name");
  const slugField = form.register("slug");

  const onSubmit = async (values: DepartmentFormValues) => {
    setSubmitConflict(null);
    const payload = {
      name: values.name.trim(),
      slug: values.slug.trim().toLowerCase(),
      description: values.description.trim(),
      icon: values.icon,
      isActive: values.isActive,
    };

    try {
      if (department) {
        await updateMutation.mutateAsync({
          departmentId: department.id,
          payload,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }
      onClose();
    } catch (error) {
      if (isApiClientError(error) && error.status === 409) {
        setSubmitConflict(error.message);
      }
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      {submitConflict ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription>{submitConflict}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="dept-name-input">Department Name</Label>
          <Input
            id="dept-name-input"
            placeholder="e.g. Endocrinology"
            disabled={isPending}
            {...nameField}
            onChange={(event) => {
              void nameField.onChange(event);
              if (!slugManuallyEditedRef.current) {
                form.setValue("slug", slugifyDepartmentName(event.target.value), {
                  shouldValidate: false,
                });
              }
            }}
          />
          {form.formState.errors.name ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {form.formState.errors.name.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="dept-slug-input">URL Slug</Label>
          <Input
            id="dept-slug-input"
            placeholder="e.g. endocrinology"
            disabled={isPending}
            {...slugField}
            onChange={(event) => {
              slugManuallyEditedRef.current = true;
              void slugField.onChange(event);
            }}
          />
          {form.formState.errors.slug ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {form.formState.errors.slug.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="dept-description-input">Clinical Description</Label>
        <Textarea
          id="dept-description-input"
          rows={3}
          placeholder="Describe the conditions and specialist care covered by this department..."
          disabled={isPending}
          {...form.register("description")}
        />
        {form.formState.errors.description ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {form.formState.errors.description.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label>Specialty Icon</Label>
        <DepartmentIconPicker
          value={selectedIcon}
          onChange={(iconKey) =>
            form.setValue("icon", iconKey, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          disabled={isPending}
        />
      </div>

      <div className="flex items-center justify-between rounded-xl border border-border/80 bg-muted/20 px-3.5 py-2.5">
        <div className="space-y-0.5">
          <Label htmlFor="dept-active-toggle" className="text-sm font-medium">
            Active Public Visibility
          </Label>
          <p className="text-xs text-muted-foreground">
            Show this department in specialist filters and homepage browse cards.
          </p>
        </div>
        <input
          id="dept-active-toggle"
          type="checkbox"
          checked={isActiveValue}
          disabled={isPending}
          onChange={(e) =>
            form.setValue("isActive", e.target.checked, { shouldDirty: true })
          }
          className="size-4 rounded border-input accent-primary"
        />
      </div>

      <DialogFooter className="gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isPending}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden="true" />
              Saving…
            </>
          ) : isEditMode ? (
            "Save Department Changes"
          ) : (
            "Create Department"
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function DepartmentFormDialog({
  open,
  department,
  onClose,
}: DepartmentFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[540px]">
        <DialogHeader>
          <DialogTitle>
            {department ? "Edit Medical Department" : "Add Medical Department"}
          </DialogTitle>
          <DialogDescription>
            {department
              ? "Update specialty details, public slug, icon, or visibility status."
              : "Create a new CareSync medical specialty category for specialists and patients."}
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <DepartmentFormBody
            key={department ? department.id : "new-department"}
            department={department}
            onClose={onClose}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
