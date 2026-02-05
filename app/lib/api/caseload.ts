import { apiClient } from "../api-client";
import { ApiResponse } from "./workers";

/**
 * TypeScript Interfaces
 */
export type PatientCondition =
  | "diabetes"
  | "hypertension"
  | "heart_disease"
  | "copd"
  | "kidney_disease"
  | "asthma"
  | "hiv"
  | "other";

export type PatientStatus =
  | "active"
  | "active_defaulter"
  | "iit"
  | "inactive"
  | "paused"
  | "discharged"
  | "transferred_out"
  | "dead";

export interface Patient {
  uid: string;
  first_name: string;
  last_name: string;
  primary_condition: PatientCondition;
  status: PatientStatus;
  last_interaction?: string;
}

export interface CaseloadQueryParams {
  search?: string;
  condition?: PatientCondition;
  status?: PatientStatus;
  skip?: number;
  limit?: number;
}

/**
 * Helper to convert a params object into a query string.
 * Changed 'any' to a union of allowed primitive types.
 */
const buildQueryString = (
  params?: Record<string, string | number | boolean | null | undefined>
) => {
  if (!params) return "";
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

export const caseloadApi = {
  /**
   * GET /api/v1/caseload/my
   */
  getMyCaseload: async (params?: CaseloadQueryParams) => {
    // Fixed: Specify the Record type instead of 'any'
    const query = buildQueryString(
      params as Record<string, string | number | boolean | null | undefined>
    );
    const response = await apiClient.get<ApiResponse<Patient[]>>(
      `/caseload/my${query}`
    );
    return response.data;
  },

  /**
   * GET /api/v1/caseload/unassigned
   */
  getUnassignedPatients: async (
    params?: Omit<CaseloadQueryParams, "status">
  ) => {
    const query = buildQueryString(
      params as Record<string, string | number | undefined>
    );
    const response = await apiClient.get<ApiResponse<Patient[]>>(
      `/caseload/unassigned${query}`
    );
    return response.data;
  },

  /**
   * POST /api/v1/caseload/assign
   */
  assignPatient: async (patientUid: string, workerId: string) => {
    const query = buildQueryString({
      patient_uid: patientUid,
      worker_id: workerId,
    });
    const response = await apiClient.post<ApiResponse<string>>(
      `/caseload/assign${query}`,
      {}
    );
    return response.data;
  },
};
