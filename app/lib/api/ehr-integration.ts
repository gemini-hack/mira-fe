import { apiClient } from "../api-client"; // Adjust path as needed

/* -------------------- Types & Interfaces -------------------- */

export interface EhrStatus {
  is_connected: boolean;
  connected_system: string | null;
  last_sync_at: string | null;
  organization_id: string;
}

export interface EhrConnectRequest {
  ehr_type: string;
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  use_ssl: boolean;
}

export interface SyncResponse {
  status: string;
  status_code: number;
  message: string;
  data: {
    job_id: string;
    status: string;
    patients_imported: number;
    patients_updated: number;
    patients_failed: number;
    issues_flagged: string[];
    next_step: string;
  };
}

export interface SyncRequest {
  demo_mode: boolean;
  patient_count: number;
}

export interface SupportedEhrSystem {
  id: string;
  name: string;
  description?: string;
}

export interface SyncResponse {
  job_id: string;
  message: string;
}

export interface SyncStatus {
  job_id: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  patients_synced?: number;
  error?: string;
}

/* -------------------- EHR Integration API -------------------- */

export const ehrApi = {
  /**
   * Test connection to an EHR system.
   * POST /api/v1/ehr/connect
   */
  connect: async (
    credentials: EhrConnectRequest
  ): Promise<{ message: string }> => {
    return apiClient.post<{ message: string }>("/ehr/connect", credentials);
  },

  /**
   * Trigger a patient sync from the connected EHR.
   * Returns a job_id for tracking.
   * POST /api/v1/ehr/sync
   */
  triggerSync: async (payload: SyncRequest): Promise<SyncResponse> => {
    return apiClient.post<SyncResponse>("/ehr/sync", payload);
  },

  /**
   * Get the current EHR connection status for the organization.
   * GET /api/v1/ehr/status
   */
  getStatus: async (): Promise<EhrStatus> => {
    return apiClient.get<EhrStatus>("/ehr/status");
  },

  /**
   * Get list of supported EHR systems (Epic, Cerner, etc.)
   * GET /api/v1/ehr/supported-systems
   */
  getSupportedSystems: async (): Promise<SupportedEhrSystem[]> => {
    return apiClient.get<SupportedEhrSystem[]>("/ehr/supported-systems");
  },

  /**
   * Get status of a specific sync job.
   * NOTE: Based on doc description "Use GET /ehr/sync/{job_id}/status"
   */
  getSyncJobStatus: async (jobId: string): Promise<SyncStatus> => {
    return apiClient.get<SyncStatus>(`/ehr/sync/${jobId}/status`);
  },
};
