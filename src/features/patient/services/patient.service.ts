import { api } from "@/lib/api";
import type {
  PatientAnalyticsResponse,
  PatientAnalyticsSummary,
} from "@/features/patient/types/patient.types";

const PATIENT_ANALYTICS_ENDPOINT = "/analytics/patient" as const;

export const patientService = {
  async getPatientAnalytics(
    signal?: AbortSignal
  ): Promise<PatientAnalyticsSummary> {
    const response = await api.get<PatientAnalyticsResponse>(
      PATIENT_ANALYTICS_ENDPOINT,
      { signal }
    );
    return response.data;
  },
};
