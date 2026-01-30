import { apiClient, ApiError } from "../api-client";

/* -------------------- Interfaces -------------------- */

export interface PatientStats {
  total_active: number;
  new_this_week: number;
  by_condition: Record<string, number>;
  by_status: Record<string, number>;
}

export interface AlertStats {
  total_pending: number;
  critical_count: number;
  high_priority_count: number;
  by_category: Record<string, number>;
}

export interface AgentAction {
  [key: string]: number;
}

export interface AgentStats {
  actions_today: number;
  actions_pending: number;
  top_actions: AgentAction[];
}

export interface AdminAnalyticsResponse {
  organization_id: string;
  organization_name: string;
  generated_at: string;
  patients: PatientStats;
  alerts: AlertStats;
  agents: AgentStats;
}

/* -------------------- Service Logic -------------------- */

/**
 * Fetches high-level statistics for the admin dashboard using the authorized apiClient.
 * Endpoint: GET /api/v1/analytics/dashboard
 */
export const getAdminAnalytics = async (): Promise<AdminAnalyticsResponse> => {
  try {
    // The apiClient already prepends the API_BASE_URL and handles Authorization headers
    return await apiClient.get<AdminAnalyticsResponse>("/analytics/dashboard");
  } catch (error) {
    /**
     * Error Message Cleaning:
     * Your apiClient's handleResponse throws an ApiError.
     * We strip status codes like "401: " or "[401] " from the message here
     * so the UI only shows the clean text.
     */
    let cleanMessage = "Failed to load analytics data";

    if (error instanceof ApiError) {
      const rawMessage = error.message;
      cleanMessage = rawMessage
        .replace(/^\[.*?\]\s*/, "")
        .replace(/^\d+:\s*/, "")
        .trim();
    } else if (error instanceof Error) {
      const rawMessage = error.message;
      cleanMessage = rawMessage
        .replace(/^\[.*?\]\s*/, "")
        .replace(/^\d+:\s*/, "")
        .trim();
    }

    throw new Error(cleanMessage);
  }
};
