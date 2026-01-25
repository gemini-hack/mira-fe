import { apiClient } from "../api-client";

/**
 * Interface Definitions based on Swagger docs
 */
export interface CallSession {
  id: string;
  patient_id: string;
  worker_id: string;
  status: "active" | "completed" | "missed" | "failed";
  started_at: string;
  ended_at?: string;
  room_name: string;
  duration_seconds?: number;
}

export interface ListSessionsParams {
  patient_id?: string | null;
  status_filter?: string | null;
  page?: number;
  per_page?: number;
}

export interface InitiateCallDTO {
  patient_id: string;
  // Add other body fields here if required by your schema
}

export interface CallServiceStatus {
  enabled: boolean;
  configured: boolean;
  provider?: string;
}

/**
 * Helper function to build query string from params
 */
function buildQueryString(params?: ListSessionsParams): string {
  if (!params) return "";

  const searchParams = new URLSearchParams();

  if (params.patient_id) searchParams.append("patient_id", params.patient_id);
  if (params.status_filter)
    searchParams.append("status_filter", params.status_filter);
  if (params.page !== undefined)
    searchParams.append("page", params.page.toString());
  if (params.per_page !== undefined)
    searchParams.append("per_page", params.per_page.toString());

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
}

/**
 * Calls API Service
 */
export const callsApi = {
  /**
   * POST /api/v1/calls/initiate
   * Triggers an outbound call asynchronously via Celery.
   * Returns a Task ID (string).
   */
  initiateCall: (data: InitiateCallDTO) =>
    apiClient.post<string>("/calls/initiate", data),

  /**
   * GET /api/v1/calls/sessions
   * List call sessions for the user's organization with filtering and pagination.
   */
  listSessions: (params?: ListSessionsParams) =>
    apiClient.get<CallSession[]>(`/calls/sessions${buildQueryString(params)}`),

  /**
   * GET /api/v1/calls/sessions/{session_id}
   * Get details of a specific call session.
   */
  getSessionDetails: (sessionId: string) =>
    apiClient.get<CallSession>(`/calls/sessions/${sessionId}`),

  /**
   * POST /api/v1/calls/sessions/{room_name}/end
   * Ends an active call by closing the LiveKit room.
   */
  endCall: (roomName: string) =>
    apiClient.post<string>(`/calls/sessions/${roomName}/end`, {}),

  /**
   * GET /api/v1/calls/status
   * Check if phone calling is enabled and configured.
   */
  getServiceStatus: () =>
    apiClient.get<CallServiceStatus | string>("/calls/status"),
};
