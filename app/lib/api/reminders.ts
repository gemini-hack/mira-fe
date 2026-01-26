import { apiClient } from "../api-client";

/* -------------------- Types & Interfaces -------------------- */

export interface Reminder {
  id: string;
  appointment_id: string;
  patient_id: string;
  organization_id: string;
  channels: string[];
  scheduled_send_time: string;
  status: "scheduled" | "sent" | "failed" | "cancelled";
  attempts: Record<string, unknown>;
  created_by_agent: string;
  reminder_type: string;
  created_at: string;
  updated_at: string;
}

export interface ReminderListResponse {
  reminders: Reminder[];
  total: number;
  skip: number;
  limit: number;
}

export interface ReminderFilters {
  status?: string;
  patient_id?: string;
  appointment_id?: string;
  skip?: number;
  limit?: number;
}

/* -------------------- Reminders API -------------------- */

export const remindersApi = {
  /**
   * List reminders with filtering.
   * Uses authorized GET with query parameters.
   */
  list: async (
    filters: ReminderFilters = {}
  ): Promise<ReminderListResponse> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });

    const queryString = params.toString();
    const endpoint = `/reminders${queryString ? `?${queryString}` : ""}`;

    return apiClient.get<ReminderListResponse>(endpoint);
  },

  /**
   * Get a single reminder with full attempt details.
   */
  getById: async (reminderId: string): Promise<Reminder> => {
    return apiClient.get<Reminder>(`/reminders/${reminderId}`);
  },

  /**
   * Manually trigger an immediate reminder for an appointment.
   * POST /api/v1/reminders/appointments/{appointment_id}/send-now
   */
  sendNow: async (
    appointmentId: string
  ): Promise<{ message: string; id: string }> => {
    // Using Record<string, never> tells TS this object must be empty
    return apiClient.post<
      { message: string; id: string },
      Record<string, never>
    >(`/reminders/appointments/${appointmentId}/send-now`, {});
  },

  /**
   * Cancel a pending reminder.
   * PATCH /api/v1/reminders/{reminder_id}/cancel
   */
  cancel: async (reminderId: string): Promise<{ message: string }> => {
    return apiClient.patch<{ message: string }, Record<string, never>>(
      `/reminders/${reminderId}/cancel`,
      {}
    );
  },

  /**
   * Get full decision trace for an agent action.
   */
  getDecisionTrace: async (actionId: string): Promise<string> => {
    return apiClient.get<string>(`/reminders/debug/action/${actionId}/trace`);
  },
};
