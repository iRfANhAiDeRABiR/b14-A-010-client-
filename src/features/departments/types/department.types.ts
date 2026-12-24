import type { ApiResponse } from "@/types";

export type DepartmentIconKey =
  | "heart-pulse"
  | "brain"
  | "baby"
  | "sparkles"
  | "bone"
  | "stethoscope"
  | "activity"
  | "eye"
  | "shield-plus";

export type DepartmentAccentKey =
  | "rose"
  | "violet"
  | "sky"
  | "amber"
  | "indigo"
  | "teal";

export interface MedicalDepartment {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon?: string;
  doctorCount?: number | null;
  isActive: boolean;
}

export type DepartmentsResponse = ApiResponse<MedicalDepartment[]>;
