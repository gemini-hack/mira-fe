import { apiClient } from "../api-client";

/* -------------------- Agent Actions Interfaces -------------------- */

export interface AgentAction {
  id: string;
  patient_id: string;
  organization_id: string;
  action_type: string;
  status: "pending" | "executed" | "failed" | "cancelled";
  content: Record<string, unknown>;
  description?: string;
  recipient: string;
  ai_reasoning: string;
  confidence_score: number;
  triggered_by_reading_id?: string;
  triggered_by_alert_id?: string;
  scheduled_at: string;
  executed_at?: string;
  created_at: string;
  decision_trace: Record<string, unknown>;
}

export interface AgentActionsQueryParams {
  skip?: number;
  limit?: number;
}

/* -------------------- Sub-Profile Interfaces -------------------- */

export interface HivProfile extends Record<string, unknown> {
  date_of_diagnosis: string;
  art_start_date: string;
  baseline_viral_load: number;
  baseline_cd4_count: number;
  initial_art_regimen: string;
  current_art_regimen: string;
  last_refill_date: string;
  refill_months: number;
  next_refill_date: string;
  last_viral_load_sample_date: string;
  last_viral_load_result_date: string;
  last_viral_load_result: number;
}

export interface HypertensionProfile extends Record<string, unknown> {
  date_of_diagnosis: string;
  baseline_systolic: number;
  baseline_diastolic: number;
  target_systolic: number;
  target_diastolic: number;
  current_medication: string;
  medication_start_date: string;
  has_diabetes: boolean;
  has_kidney_disease: boolean;
  has_heart_disease: boolean;
  last_checkup_date: string;
  next_checkup_date: string;
}

export interface DiabetesProfile extends Record<string, unknown> {
  date_of_diagnosis: string;
  diabetes_type: string;
  baseline_hba1c: number;
  target_hba1c: number;
  baseline_fasting_glucose: number;
  target_fasting_glucose: number;
  current_treatment: string;
  insulin_regimen: string;
  last_hba1c_date: string;
  last_hba1c_result: number;
  last_eye_exam_date: string;
  last_foot_exam_date: string;
  last_kidney_function_date: string;
}

/* -------------------- Main Patient Interfaces -------------------- */

export interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: "male" | "female" | "other";
  phone: string;
  email: string;
  address: string;
  primary_condition: string;
  secondary_conditions: string[];
  medical_history: string;
  current_medications: string[];
  allergies: string[];
  organization_id: string;
  patient_uid: string;
  status: "active" | "inactive" | "archived";
  created_at: string;
  updated_at: string;
  hiv_profile?: HivProfile;
  hypertension_profile?: HypertensionProfile;
  diabetes_profile?: DiabetesProfile;
  condition_profile?: {
    risk_factors?: Record<string, unknown>;
    current_symptoms?: Record<string, unknown>;
    treatment_plan?: Record<string, unknown>;
  };
}

export interface CreatePatientDTO {
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: "male" | "female" | "other";
  phone: string;
  email: string;
  address: string;
  primary_condition: string;
  secondary_conditions?: string[];
  medical_history?: string;
  current_medications?: string[];
  allergies?: string[];
  patient_uid?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  emergency_contact_relationship?: string;
  primary_physician_id?: string;
  assigned_nurse_id?: string;
  care_coordinator_id?: string;
  monitoring_frequency?: string;
  preferred_contact_method?: string;
  preferred_contact_time?: string;
  timezone?: string;
  preferred_language?: string;
  hiv_profile?: Partial<HivProfile>;
  hypertension_profile?: Partial<HypertensionProfile>;
  diabetes_profile?: Partial<DiabetesProfile>;
}

export interface PatientsListResponse {
  status: string;
  status_code: number;
  message: string;
  data: {
    patients: Patient[];
    total: number;
    skip: number;
    limit: number;
  };
}

/* -------------------- API Response Wrapper Interface -------------------- */
interface ApiResponse<T> {
  status: string;
  status_code: number;
  message: string;
  data: T;
}

/* -------------------- Helper Functions -------------------- */

function cleanProfileData<T extends Record<string, unknown>>(
  profile: Partial<T>
): Partial<T> | undefined {
  const cleaned = Object.entries(profile).reduce((acc, [key, value]) => {
    if (value !== "" && value !== undefined && value !== null) {
      acc[key as keyof T] = value;
    }
    return acc;
  }, {} as Partial<T>);

  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
}

/* -------------------- API Service -------------------- */

export const patientsApi = {
  createPatient: async (data: CreatePatientDTO): Promise<Patient> => {
    const payload: CreatePatientDTO = {
      first_name: data.first_name,
      last_name: data.last_name,
      date_of_birth: data.date_of_birth,
      gender: data.gender,
      phone: data.phone || "",
      email:
        data.email ||
        `${data.first_name?.toLowerCase()}${Math.floor(
          Math.random() * 1000
        )}@hospital.com`,
      address: data.address || "No Address Provided",
      primary_condition: data.primary_condition,
      secondary_conditions: data.secondary_conditions || [],
      medical_history:
        data.medical_history || "No significant history recorded",
      current_medications: data.current_medications || [],
      allergies: data.allergies || [],
      patient_uid: data.patient_uid || `PAT-${Date.now().toString().slice(-6)}`,
      timezone: data.timezone || "UTC",
      preferred_language: data.preferred_language || "en",
    };

    if (data.monitoring_frequency)
      payload.monitoring_frequency = data.monitoring_frequency;
    if (data.preferred_contact_method)
      payload.preferred_contact_method = data.preferred_contact_method;
    if (data.preferred_contact_time)
      payload.preferred_contact_time = data.preferred_contact_time;

    if (data.primary_physician_id && data.primary_physician_id.trim() !== "") {
      payload.primary_physician_id = data.primary_physician_id;
    }

    if (data.hiv_profile) {
      const cleaned = cleanProfileData(data.hiv_profile);
      if (cleaned) payload.hiv_profile = cleaned;
    }
    if (data.hypertension_profile) {
      const cleaned = cleanProfileData(data.hypertension_profile);
      if (cleaned) payload.hypertension_profile = cleaned;
    }
    if (data.diabetes_profile) {
      const cleaned = cleanProfileData(data.diabetes_profile);
      if (cleaned) payload.diabetes_profile = cleaned;
    }

    return apiClient.post<Patient>("/patients", payload);
  },

  listPatients: async (
    skip = 0,
    limit = 50,
    status?: string,
    condition?: string,
    search?: string
  ): Promise<PatientsListResponse> => {
    const params = new URLSearchParams({
      skip: skip.toString(),
      limit: limit.toString(),
    });

    if (status) params.append("status", status);
    if (condition) params.append("condition", condition);
    if (search) params.append("search", search);

    return apiClient.get<PatientsListResponse>(
      `/patients?${params.toString()}`
    );
  },

  getPatient: async (patientId: string): Promise<Patient> => {
    const response = await apiClient.get<ApiResponse<Patient>>(
      `/patients/${patientId}`
    );
    // Extract the data field from the API response
    return response.data;
  },

  updatePatient: async (
    patientId: string,
    data: Partial<CreatePatientDTO>
  ): Promise<Patient> => {
    return apiClient.patch<Patient>(`/patients/${patientId}`, data);
  },

  deletePatient: async (patientId: string): Promise<void> => {
    return apiClient.delete(`/patients/${patientId}`);
  },

  batchUploadCsv: async (file: File): Promise<{ message: string }> => {
    const formData = new FormData();
    formData.append("file", file);

    return apiClient.postFormData<{ message: string }>(
      "/patients/batch-upload",
      formData
    );
  },

  ingestDocument: async (file: File): Promise<Patient> => {
    const formData = new FormData();
    formData.append("file", file);

    return apiClient.postFormData<Patient>(
      "/patients/ingest/document",
      formData
    );
  },

  /**
   * Get Agent Actions for a specific patient
   * GET /api/v1/patients/{patient_id}/agent-actions
   */
  getPatientAgentActions: async (
    patientId: string,
    params: AgentActionsQueryParams = { skip: 0, limit: 50 }
  ): Promise<AgentAction[]> => {
    const query = new URLSearchParams({
      skip: (params.skip || 0).toString(),
      limit: (params.limit || 50).toString(),
    }).toString();

    return apiClient.get<AgentAction[]>(
      `/patients/${patientId}/agent-actions?${query}`
    );
  },
};
