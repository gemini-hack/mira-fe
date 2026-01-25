import { apiClient } from "../api-client";

/* -------------------- Sub-Profile Interfaces -------------------- */

export interface HivProfile {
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
  id?: string;
  patient_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface HypertensionProfile {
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
  id?: string;
  patient_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface DiabetesProfile {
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
  id?: string;
  patient_id?: string;
  created_at?: string;
  updated_at?: string;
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
}

export interface CreatePatientDTO extends Omit<
  Patient,
  "id" | "organization_id" | "status" | "created_at" | "updated_at"
> {
  primary_physician_id?: string;
  assigned_nurse_id?: string;
  care_coordinator_id?: string;
  monitoring_frequency?: string;
  preferred_contact_method?: string;
  preferred_contact_time?: string;
  timezone?: string;
  preferred_language?: string;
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

/* -------------------- API Service -------------------- */

export const patientsApi = {
  /**
   * Create a new patient with optional disease profiles
   */
  createPatient: async (data: CreatePatientDTO): Promise<Patient> => {
    // Note: handleResponse in apiClient will return the .data property
    return apiClient.post<Patient>("/patients", data);
  },

  /**
   * List all patients (paginated)
   */
  listPatients: async (
    skip = 0,
    limit = 100
  ): Promise<PatientsListResponse> => {
    return apiClient.get<PatientsListResponse>(
      `/patients?skip=${skip}&limit=${limit}`
    );
  },

  /**
   * Get specific patient details by ID
   */
  getPatient: async (patientId: string): Promise<Patient> => {
    return apiClient.get<Patient>(`/patients/${patientId}`);
  },

  /**
   * Update patient information
   */
  updatePatient: async (
    patientId: string,
    data: Partial<CreatePatientDTO>
  ): Promise<Patient> => {
    return apiClient.patch<Patient>(`/patients/${patientId}`, data);
  },

  /**
   * Delete a patient record
   */
  deletePatient: async (patientId: string): Promise<void> => {
    return apiClient.delete(`/patients/${patientId}`);
  },

  /**
   * Batch upload patients via CSV
   * Uses multipart/form-data
   */
  batchUploadCsv: async (file: File): Promise<{ message: string }> => {
    const formData = new FormData();
    formData.append("file", file);

    // Note: authorizedFetch in your apiClient handles the Authorization header.
    // We pass null to headers here because fetch will automatically set the
    // boundary for multipart/form-data when body is FormData.
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api/v1"}/patients/batch-upload`,
      {
        method: "POST",
        body: formData,
        headers: {
          // We let the browser set the Content-Type with boundary
          Authorization: `Bearer ${localStorage.getItem("access_token")}`, // Fallback if using outside apiClient
        },
      }
    );

    if (!response.ok) throw new Error("Batch upload failed");
    return response.json();
  },
};
