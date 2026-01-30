import { apiClient } from "../api-client";
import { ApiResponse } from "./workers";

/* -------------------- Types & Interfaces -------------------- */

export interface GoogleCalendarStatus {
  connected: boolean;
  status: "active" | "inactive" | string;
  provider: "google";
  email: string;
  last_synced_at: string;
}

export interface GoogleCalendarItem {
  id: string;
  summary: string;
  description?: string;
  primary: boolean;
  selected: boolean;
}

export interface GoogleCalendarsList {
  calendars: GoogleCalendarItem[];
}

export interface IntegrationActionResponse {
  message: string;
  provider: "google";
}

/* -------------------- Calendar API Service -------------------- */

export const calendarApi = {
  /**
   * GET /api/v1/integrations/google/status
   * Get the current user's Google Calendar integration status.
   */
  getStatus: async () => {
    const response = await apiClient.get<ApiResponse<GoogleCalendarStatus>>(
      "/integrations/google/status"
    );
    return response.data;
  },

  /**
   * POST /api/v1/integrations/google/initiate
   * Initiate Google Calendar connection via email magic link.
   */
  initiateOAuth: async () => {
    const response = await apiClient.post<
      ApiResponse<IntegrationActionResponse>
    >("/integrations/google/initiate", {});
    return response.data;
  },

  /**
   * DELETE /api/v1/integrations/google/disconnect
   * Disconnect Google Calendar integration.
   */
  disconnect: async () => {
    const response = await apiClient.delete<
      ApiResponse<IntegrationActionResponse>
    >("/integrations/google/disconnect");
    return response.data;
  },

  /**
   * GET /api/v1/integrations/google/calendars
   * List all calendars accessible by the user's Google account.
   */
  listCalendars: async () => {
    const response = await apiClient.get<ApiResponse<GoogleCalendarsList>>(
      "/integrations/google/calendars"
    );
    return response.data;
  },
};
