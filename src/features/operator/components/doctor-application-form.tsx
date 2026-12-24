"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Edit3,
  FileCheck2,
  GraduationCap,
  Loader2,
  Send,
  Stethoscope,
} from "lucide-react";

import { DashboardSection } from "@/components/dashboard/shared/dashboard-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { useClinics } from "@/features/clinics/hooks/use-clinics";
import { useDepartments } from "@/features/departments/hooks/use-departments";
import { CertificationUpload } from "@/features/operator/components/certification-upload";
import { QualificationFields } from "@/features/operator/components/qualification-fields";
import { VerificationProgress } from "@/features/operator/components/verification-progress";
import { useSubmitDoctorApplication } from "@/features/operator/hooks/use-operator-profile";
import {
  OPERATOR_FIELD_LIMITS,
  PROFESSIONAL_TITLE_SUGGESTIONS,
  operatorApplicationSchema,
  parseConditionsList,
  type OperatorApplicationFormValues,
} from "@/features/operator/schemas/operator.schema";
import type {
  OperatorProfileRecord,
  SubmitOperatorApplicationPayload,
} from "@/features/operator/types/operator.types";
import { cn } from "@/lib/utils";
import type { ConsultationMode } from "@/types";

export interface DoctorApplicationFormProps {
  initialProfile: OperatorProfileRecord;
  isResubmission?: boolean;
  onSubmitted?: () => void;
  onCancelResubmission?: () => void;
}

const CUSTOM_CLINIC_VALUE = "__custom__";

const STEP_VALIDATION_FIELDS: readonly (readonly (keyof OperatorApplicationFormValues)[])[] =
  [
    [
      "professionalTitle",
      "departmentId",
      "specialization",
      "experience",
      "registrationNumber",
      "biography",
      "medicalConditionsText",
    ],
    ["qualifications"],
    [
      "clinicId",
      "clinicRequestName",
      "clinicAddress",
      "city",
      "consultationFee",
      "consultationModes",
    ],
    ["documents"],
    ["confirmAccuracy"],
  ] as const;

const PRACTICE_CITY_SUGGESTIONS = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
  "Mymensingh",
] as const;

function buildDefaultValues(
  profile: OperatorProfileRecord
): OperatorApplicationFormValues {
  const defaultYear = new Date().getFullYear() - 5;

  return {
    professionalTitle: profile.professionalTitle || "",
    departmentId: profile.departmentId || "",
    specialization: profile.specialization || "",
    experience:
      typeof profile.experience === "number" && !Number.isNaN(profile.experience)
        ? profile.experience
        : 0,
    registrationNumber: profile.registrationNumber || "",
    biography: profile.biography || "",
    medicalConditionsText: profile.medicalConditions.join(", "),
    qualifications:
      profile.qualifications.length > 0
        ? profile.qualifications.map((item) => ({
            degree: item.degree,
            specialization: item.specialization ?? "",
            institution: item.institution,
            year: item.year,
          }))
        : [
            {
              degree: "",
              specialization: "",
              institution: "",
              year: defaultYear,
            },
          ],
    clinicId: profile.clinicId ?? "",
    clinicRequestName:
      !profile.clinicId && profile.clinicName ? profile.clinicName : "",
    clinicAddress: profile.clinicAddress ?? "",
    city: profile.city || "",
    consultationFee:
      typeof profile.consultationFee === "number" &&
      !Number.isNaN(profile.consultationFee)
        ? profile.consultationFee
        : 0,
    consultationModes:
      profile.consultationModes.length > 0
        ? profile.consultationModes
        : ["In-Person", "Online"],
    documents: profile.documents ?? [],
    confirmAccuracy: false,
  };
}

export function DoctorApplicationForm({
  initialProfile,
  isResubmission = false,
  onSubmitted,
  onCancelResubmission,
}: DoctorApplicationFormProps) {
  const [currentStep, setCurrentStep] = React.useState(0);
  const [maxReachedStep, setMaxReachedStep] = React.useState(0);

  const { departments, isPending: isDepartmentsLoading } = useDepartments();
  const { clinics, isPending: isClinicsLoading } = useClinics({
    page: 1,
    limit: 24,
  });
  const { mutateAsync: submitApplication, isPending: isSubmitting } =
    useSubmitDoctorApplication();

  const {
    control,
    register,
    handleSubmit,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<OperatorApplicationFormValues>({
    resolver: zodResolver(operatorApplicationSchema),
    mode: "onTouched",
    defaultValues: buildDefaultValues(initialProfile),
  });

  const watchedBio = useWatch({ control, name: "biography" }) ?? "";
  const watchedClinicId = useWatch({ control, name: "clinicId" }) ?? "";
  const watchedDocuments = useWatch({ control, name: "documents" }) ?? [];
  const watchedModes = useWatch({ control, name: "consultationModes" }) ?? [];
  const allValues = useWatch({ control });

  const isCustomClinic = watchedClinicId === CUSTOM_CLINIC_VALUE;

  const selectedDepartmentName = React.useMemo(() => {
    const match = departments.find(
      (dept) => dept.id === allValues.departmentId || dept.slug === allValues.departmentId
    );
    return match?.name ?? allValues.departmentId ?? "Not selected";
  }, [departments, allValues.departmentId]);

  const selectedClinicLabel = React.useMemo(() => {
    if (isCustomClinic) {
      return allValues.clinicRequestName?.trim() || "Independent / Custom Practice";
    }
    const match = clinics.find((clinic) => clinic.id === watchedClinicId);
    return match?.name ?? (watchedClinicId ? watchedClinicId : "Not specified");
  }, [clinics, isCustomClinic, watchedClinicId, allValues.clinicRequestName]);

  const handleNextStep = async () => {
    const fieldsToValidate = STEP_VALIDATION_FIELDS[currentStep];
    if (!fieldsToValidate) {
      return;
    }

    const isValid = await trigger([...fieldsToValidate], {
      shouldFocus: true,
    });

    if (!isValid) {
      return;
    }

    const next = Math.min(currentStep + 1, STEP_VALIDATION_FIELDS.length - 1);
    setCurrentStep(next);
    setMaxReachedStep((prev) => Math.max(prev, next));
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleJumpToStep = (stepIndex: number) => {
    setCurrentStep(stepIndex);
  };

  const handleToggleConsultationMode = (
    mode: ConsultationMode,
    checked: boolean
  ) => {
    const next = checked
      ? Array.from(new Set([...watchedModes, mode]))
      : watchedModes.filter((item) => item !== mode);

    setValue("consultationModes", next, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const onSubmit = async (values: OperatorApplicationFormValues) => {
    const payload: SubmitOperatorApplicationPayload = {
      professionalTitle: values.professionalTitle.trim(),
      departmentId: values.departmentId.trim(),
      specialization: values.specialization.trim(),
      qualifications: values.qualifications.map((item) => ({
        degree: item.degree.trim(),
        specialization: item.specialization?.trim() || undefined,
        institution: item.institution.trim(),
        year: item.year,
      })),
      experience: values.experience,
      registrationNumber: values.registrationNumber.trim(),
      clinicId:
        values.clinicId && values.clinicId !== CUSTOM_CLINIC_VALUE
          ? values.clinicId
          : null,
      clinicRequestName:
        values.clinicId === CUSTOM_CLINIC_VALUE
          ? values.clinicRequestName?.trim() || undefined
          : undefined,
      clinicAddress: values.clinicAddress?.trim() || undefined,
      city: values.city.trim(),
      consultationFee: values.consultationFee,
      consultationModes: values.consultationModes,
      medicalConditions: parseConditionsList(values.medicalConditionsText),
      biography: values.biography.trim(),
      documentIds: values.documents.map((doc) => doc.id),
    };

    try {
      await submitApplication(payload);
      onSubmitted?.();
    } catch {
      // Handled via toast in useSubmitDoctorApplication
    }
  };

  return (
    <div className="space-y-6">
      <VerificationProgress
        currentStep={currentStep}
        maxReachedStep={maxReachedStep}
        onSelectStep={handleJumpToStep}
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* STEP 1: Professional Information */}
        {currentStep === 0 ? (
          <DashboardSection
            title="Step 1: Professional Information"
            description="Provide your clinical title, department, license registration number, and specialist biography."
          >
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="operator-title">
                    Professional Title{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="operator-title"
                    placeholder="e.g., Senior Consultant"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.professionalTitle)}
                    {...register("professionalTitle")}
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {PROFESSIONAL_TITLE_SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        disabled={isSubmitting}
                        onClick={() =>
                          setValue("professionalTitle", suggestion, {
                            shouldDirty: true,
                            shouldValidate: true,
                          })
                        }
                        className="rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                  {errors.professionalTitle ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {errors.professionalTitle.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="operator-department">
                    Medical Department{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Controller
                    control={control}
                    name="departmentId"
                    render={({ field }) =>
                      departments.length > 0 ? (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                          disabled={isSubmitting || isDepartmentsLoading}
                        >
                          <SelectTrigger
                            id="operator-department"
                            aria-invalid={Boolean(errors.departmentId)}
                            className="w-full"
                          >
                            <SelectValue placeholder="Select a department" />
                          </SelectTrigger>
                          <SelectContent position="popper">
                            {departments.map((dept) => (
                              <SelectItem key={dept.id} value={dept.id}>
                                {dept.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Input
                          id="operator-department"
                          placeholder="e.g., Cardiology"
                          disabled={isSubmitting}
                          aria-invalid={Boolean(errors.departmentId)}
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                        />
                      )
                    }
                  />
                  {errors.departmentId ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {errors.departmentId.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="operator-specialization">
                    Primary Specialization{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="operator-specialization"
                    placeholder="e.g., Interventional Cardiology"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.specialization)}
                    {...register("specialization")}
                  />
                  {errors.specialization ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {errors.specialization.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="operator-experience">
                    Years of Experience{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="operator-experience"
                    type="number"
                    min={0}
                    max={OPERATOR_FIELD_LIMITS.EXPERIENCE_MAX}
                    placeholder="e.g., 10"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.experience)}
                    {...register("experience", { valueAsNumber: true })}
                  />
                  {errors.experience ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {errors.experience.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="operator-registration">
                    Medical Registration Number (BMDC / License){" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="operator-registration"
                    placeholder="e.g., BMDC-A-54821"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.registrationNumber)}
                    {...register("registrationNumber")}
                  />
                  {errors.registrationNumber ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {errors.registrationNumber.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="operator-conditions">
                    Conditions Treated{" "}
                    <span className="text-xs font-normal text-muted-foreground">
                      (Comma separated)
                    </span>
                  </Label>
                  <Input
                    id="operator-conditions"
                    placeholder="e.g., Hypertension, Arrhythmia, Chest Pain"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.medicalConditionsText)}
                    {...register("medicalConditionsText")}
                  />
                  {errors.medicalConditionsText ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {errors.medicalConditionsText.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="operator-bio">
                    Professional Biography{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <span
                    className={cn(
                      "text-xs",
                      watchedBio.length > OPERATOR_FIELD_LIMITS.BIO_MAX
                        ? "font-medium text-destructive"
                        : "text-muted-foreground"
                    )}
                  >
                    {watchedBio.length}/{OPERATOR_FIELD_LIMITS.BIO_MAX}
                  </span>
                </div>
                <Textarea
                  id="operator-bio"
                  rows={4}
                  placeholder="Summarize your clinical background, areas of expertise, and patient care approach..."
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.biography)}
                  {...register("biography")}
                />
                {errors.biography ? (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {errors.biography.message}
                  </p>
                ) : null}
              </div>
            </div>
          </DashboardSection>
        ) : null}

        {/* STEP 2: Education & Qualifications */}
        {currentStep === 1 ? (
          <DashboardSection
            title="Step 2: Education & Qualifications"
            description="Add your medical degrees and specialist fellowships for patient transparency and administrator verification."
          >
            <QualificationFields
              control={control}
              register={register}
              errors={errors}
              disabled={isSubmitting}
            />
          </DashboardSection>
        ) : null}

        {/* STEP 3: Clinic & Consultation Information */}
        {currentStep === 2 ? (
          <DashboardSection
            title="Step 3: Clinic & Consultation Information"
            description="Specify your primary clinic affiliation, practice location, consultation fee, and consultation modes."
          >
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="operator-clinic">
                    Affiliated Clinic / Hospital
                  </Label>
                  <Controller
                    control={control}
                    name="clinicId"
                    render={({ field }) => (
                      <Select
                        value={field.value || CUSTOM_CLINIC_VALUE}
                        onValueChange={(value) => {
                          field.onChange(value);
                          const matchedClinic = clinics.find(
                            (clinic) => clinic.id === value
                          );
                          if (matchedClinic) {
                            setValue("city", matchedClinic.city, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            setValue("clinicAddress", matchedClinic.address, {
                              shouldDirty: true,
                            });
                          }
                        }}
                        disabled={isSubmitting || isClinicsLoading}
                      >
                        <SelectTrigger id="operator-clinic" className="w-full">
                          <SelectValue placeholder="Choose clinic or enter custom" />
                        </SelectTrigger>
                        <SelectContent position="popper">
                          {clinics.map((clinic) => (
                            <SelectItem key={clinic.id} value={clinic.id}>
                              {clinic.name} ({clinic.city})
                            </SelectItem>
                          ))}
                          <SelectItem value={CUSTOM_CLINIC_VALUE}>
                            Other / Request New Clinic
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="operator-city">
                    Practice City <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="operator-city"
                    list="caresync-practice-cities"
                    placeholder="e.g., Dhaka"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.city)}
                    {...register("city")}
                  />
                  <datalist id="caresync-practice-cities">
                    {PRACTICE_CITY_SUGGESTIONS.map((city) => (
                      <option key={city} value={city} />
                    ))}
                  </datalist>
                  {errors.city ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {errors.city.message}
                    </p>
                  ) : null}
                </div>
              </div>

              {isCustomClinic ? (
                <div className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-muted/20 p-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="operator-custom-clinic">
                      Clinic / Chamber Name
                    </Label>
                    <Input
                      id="operator-custom-clinic"
                      placeholder="e.g., Dhanmondi Heart Chamber"
                      disabled={isSubmitting}
                      {...register("clinicRequestName")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="operator-clinic-address">
                      Chamber Address
                    </Label>
                    <Input
                      id="operator-clinic-address"
                      placeholder="House, Road, Area"
                      disabled={isSubmitting}
                      {...register("clinicAddress")}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label htmlFor="operator-clinic-address-opt">
                    Chamber / Floor Details{" "}
                    <span className="text-xs font-normal text-muted-foreground">
                      (Optional)
                    </span>
                  </Label>
                  <Input
                    id="operator-clinic-address-opt"
                    placeholder="e.g., Level 4, Room 412, Cardiology Wing"
                    disabled={isSubmitting}
                    {...register("clinicAddress")}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="operator-fee">
                    Consultation Fee (BDT ৳){" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="operator-fee"
                    type="number"
                    min={0}
                    max={OPERATOR_FIELD_LIMITS.CONSULTATION_FEE_MAX}
                    step={50}
                    placeholder="e.g., 1200"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.consultationFee)}
                    {...register("consultationFee", { valueAsNumber: true })}
                  />
                  {errors.consultationFee ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {errors.consultationFee.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label>
                    Consultation Modes{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <div className="flex flex-wrap gap-4 pt-1">
                    {(["In-Person", "Online"] as const).map((mode) => {
                      const isChecked = watchedModes.includes(mode);
                      return (
                        <label
                          key={mode}
                          className={cn(
                            "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors",
                            isChecked
                              ? "border-primary/45 bg-accent/60 text-foreground"
                              : "border-border bg-card text-muted-foreground hover:border-primary/30"
                          )}
                        >
                          <Checkbox
                            checked={isChecked}
                            disabled={isSubmitting}
                            onCheckedChange={(checked) =>
                              handleToggleConsultationMode(
                                mode,
                                checked === true
                              )
                            }
                          />
                          <span>{mode}</span>
                        </label>
                      );
                    })}
                  </div>
                  {errors.consultationModes ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {errors.consultationModes.message}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          </DashboardSection>
        ) : null}

        {/* STEP 4: Medical Verification Documents */}
        {currentStep === 3 ? (
          <DashboardSection
            title="Step 4: Medical Verification Credentials"
            description="Upload official registration licenses or degree certificates for confidential administrator review."
          >
            <CertificationUpload
              documents={watchedDocuments}
              onChange={(nextDocs) =>
                setValue("documents", nextDocs, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              error={
                typeof errors.documents?.message === "string"
                  ? errors.documents.message
                  : undefined
              }
              disabled={isSubmitting}
            />
          </DashboardSection>
        ) : null}

        {/* STEP 5: Review & Submit */}
        {currentStep === 4 ? (
          <DashboardSection
            title="Step 5: Review & Submit Application"
            description="Verify all sections carefully before submitting your profile for CareSync administrator review."
          >
            <div className="space-y-5">
              {/* Review Summary Cards */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Professional Details */}
                <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-foreground uppercase">
                      <Stethoscope
                        className="size-4 text-primary"
                        aria-hidden="true"
                      />
                      <span>Professional Details</span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleJumpToStep(0)}
                      className="h-7 gap-1 px-2 text-xs text-primary"
                    >
                      <Edit3 className="size-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Button>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                    <div>
                      <dt className="text-muted-foreground">Title</dt>
                      <dd className="font-medium text-foreground">
                        {allValues.professionalTitle || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Department</dt>
                      <dd className="font-medium text-foreground">
                        {selectedDepartmentName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Specialization</dt>
                      <dd className="font-medium text-foreground">
                        {allValues.specialization || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Experience</dt>
                      <dd className="font-medium text-foreground">
                        {allValues.experience ?? 0} years
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-muted-foreground">
                        Registration Number
                      </dt>
                      <dd className="font-medium text-foreground">
                        {allValues.registrationNumber || "—"}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Practice & Consultation */}
                <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-foreground uppercase">
                      <Building2
                        className="size-4 text-primary"
                        aria-hidden="true"
                      />
                      <span>Clinic &amp; Fees</span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleJumpToStep(2)}
                      className="h-7 gap-1 px-2 text-xs text-primary"
                    >
                      <Edit3 className="size-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Button>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                    <div className="col-span-2">
                      <dt className="text-muted-foreground">Clinic / Chamber</dt>
                      <dd className="font-medium text-foreground">
                        {selectedClinicLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">City</dt>
                      <dd className="font-medium text-foreground">
                        {allValues.city || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Consultation Fee</dt>
                      <dd className="font-medium text-foreground">
                        ৳
                        {(allValues.consultationFee ?? 0).toLocaleString(
                          "en-US"
                        )}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-muted-foreground">Modes</dt>
                      <dd className="mt-1 flex flex-wrap gap-1.5">
                        {watchedModes.map((mode) => (
                          <Badge key={mode} variant="outline" className="text-[11px]">
                            {mode}
                          </Badge>
                        ))}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Qualifications */}
                <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-foreground uppercase">
                      <GraduationCap
                        className="size-4 text-primary"
                        aria-hidden="true"
                      />
                      <span>
                        Qualifications ({allValues.qualifications?.length ?? 0})
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleJumpToStep(1)}
                      className="h-7 gap-1 px-2 text-xs text-primary"
                    >
                      <Edit3 className="size-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Button>
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {(allValues.qualifications ?? []).map((qual, idx) => (
                      <li key={idx} className="text-foreground">
                        <span className="font-semibold">{qual?.degree}</span>
                        {qual?.specialization ? ` (${qual.specialization})` : ""}{" "}
                        — {qual?.institution}, {qual?.year}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Uploaded Documents */}
                <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-foreground uppercase">
                      <FileCheck2
                        className="size-4 text-primary"
                        aria-hidden="true"
                      />
                      <span>
                        Verification Documents ({watchedDocuments.length})
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleJumpToStep(3)}
                      className="h-7 gap-1 px-2 text-xs text-primary"
                    >
                      <Edit3 className="size-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Button>
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {watchedDocuments.map((doc) => (
                      <li
                        key={doc.id}
                        className="flex items-center gap-2 text-foreground"
                      >
                        <CheckCircle2
                          className="size-3.5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span className="truncate">{doc.fileName}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Accuracy Declaration */}
              <div className="space-y-2 rounded-xl border border-border bg-card p-4">
                <Controller
                  control={control}
                  name="confirmAccuracy"
                  render={({ field }) => (
                    <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-foreground">
                      <Checkbox
                        id="operator-confirm-accuracy"
                        checked={field.value}
                        disabled={isSubmitting}
                        onCheckedChange={(checked) =>
                          field.onChange(checked === true)
                        }
                        className="mt-1"
                      />
                      <span>
                        I confirm that the information and documents provided
                        are accurate to the best of my knowledge.
                      </span>
                    </label>
                  )}
                />
                {errors.confirmAccuracy ? (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {errors.confirmAccuracy.message}
                  </p>
                ) : null}
              </div>
            </div>
          </DashboardSection>
        ) : null}

        {/* Wizard Footer Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {currentStep > 0 ? (
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={handlePrevStep}
                className="gap-1.5"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>Previous</span>
              </Button>
            ) : isResubmission && onCancelResubmission ? (
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={onCancelResubmission}
              >
                Cancel Resubmission
              </Button>
            ) : null}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs font-medium text-muted-foreground">
              Step {currentStep + 1} of {STEP_VALIDATION_FIELDS.length}
            </span>

            {currentStep < STEP_VALIDATION_FIELDS.length - 1 ? (
              <Button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  void handleNextStep();
                }}
                className="gap-1.5"
              >
                <span>Continue</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={isSubmitting}
                className="min-w-[175px] gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="size-4" aria-hidden="true" />
                    <span>
                      {isResubmission
                        ? "Resubmit Application"
                        : "Submit Application"}
                    </span>
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
