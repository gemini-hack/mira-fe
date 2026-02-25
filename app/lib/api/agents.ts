import { apiClient } from "../api-client";

/* -------------------- Types & Interfaces -------------------- */

export type AgentActionStatus = "pending" | "executed" | "failed";
export type AlertStatus = "pending" | "acknowledged" | "resolved" | "escalated";
export type AlertSeverity = "info" | "low" | "medium" | "high" | "critical";

// Used for dynamic JSON objects where keys are strings
export type JsonObject = Record<string, unknown>;

export interface AgentAction {
  id: string;
  patient_id: string;
  organization_id: string;
  action_type: string;
  status: AgentActionStatus;
  content: JsonObject | null;
  recipient: string | null;
  ai_reasoning: string | null;
  confidence_score: number | null;
  triggered_by_reading_id?: string | null;
  triggered_by_alert_id?: string | null;
  scheduled_at?: string | null;
  executed_at?: string | null;
  created_at: string;
  decision_trace: JsonObject | null;
  patient_name?: string | null;
  patient_uid?: string | null;
}

export interface AgentAlert {
  id: string;
  patient_id: string;
  organization_id: string;
  severity: AlertSeverity;
  status: AlertStatus;
  title: string;
  description: string | null;
  ai_assessment: JsonObject | null;
  recommended_actions: JsonObject[];
  health_reading_id?: string | null;
  acknowledged_by_id?: string | null;
  acknowledged_at?: string | null;
  resolved_by_id?: string | null;
  resolved_at?: string | null;
  created_at: string;
}

export interface AgentThoughtEvent {
  cycle_id: string;
  timestamp: string;
  agent_name: string;
  stage:
    | "loading_data"
    | "specialist_analysis"
    | "supervisor_synthesis"
    | "critic_review"
    | "auto_execution"
    | "complete";
  content: string;
  patient_id: string | null;
  metadata: JsonObject;
}

export interface AgentSettings {
  enabled: boolean;
  agent_name: string;
  greeting: string;
  voice_style: string;
  language: string;
  available_voice_styles: string[];
}

export interface AgentSettingsUpdate {
  enabled?: boolean;
  agent_name?: string;
  greeting?: string;
  voice_style?: string;
  language?: string;
}

export interface AgentConfigUpdate {
  monitored_diseases: string[];
}

export interface AgentConfigResponse {
  id: string;
  name: string;
  email: string;
  type: string;
  is_active: boolean;
  is_onboarded: boolean;
  license_number: string;
  phone: string;
  created_at: string;
  disease_specializations: string[];
}

/* -------------------- Response Extraction Helper -------------------- */

/**
 * Robustly extracts an array from any response shape.
 * Handles: direct array, {data: [...]}, {data: {actions: [...]}},
 *          {data: {alerts: [...]}}, {actions: [...]}, etc.
 */
function extractArray<T>(response: unknown, key?: string): T[] {
  // Direct array
  if (Array.isArray(response)) return response;

  // Not an object — bail out
  if (!response || typeof response !== "object") return [];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const obj = response as Record<string, any>;

  // If it has a 'data' property, dig into it
  if (obj.data !== undefined) {
    // data is a direct array
    if (Array.isArray(obj.data)) return obj.data;

    // data is an object — look for a known key inside it
    if (obj.data && typeof obj.data === "object") {
      if (key && Array.isArray(obj.data[key])) return obj.data[key];
      if (Array.isArray(obj.data.actions)) return obj.data.actions;
      if (Array.isArray(obj.data.alerts)) return obj.data.alerts;
      if (Array.isArray(obj.data.items)) return obj.data.items;
    }
  }

  // Fallback: try top-level known keys
  if (key && Array.isArray(obj[key])) return obj[key];
  if (Array.isArray(obj.actions)) return obj.actions;
  if (Array.isArray(obj.alerts)) return obj.alerts;
  if (Array.isArray(obj.items)) return obj.items;

  console.warn(
    "[agentsApi] Could not extract array from response:",
    JSON.stringify(response).substring(0, 300)
  );
  return [];
}

/* -------------------- Agents API Service -------------------- */

export const agentsApi = {
  /**
   * List recent actions taken by AI agents
   */
  getActions: async (params?: {
    limit?: number;
    assigned_to_me?: boolean;
  }): Promise<AgentAction[]> => {
    const query = new URLSearchParams();
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.assigned_to_me !== undefined)
      query.append("assigned_to_me", params.assigned_to_me.toString());

    const response = await apiClient.get<unknown>(
      `/agents/actions?${query.toString()}`
    );

    return extractArray<AgentAction>(response, "actions");
  },

  /**
   * List resolved actions (history)
   */
  getResolvedActions: async (params?: {
    limit?: number;
    offset?: number;
    action_type?: string;
    from_date?: string;
    to_date?: string;
  }): Promise<AgentAction[]> => {
    const query = new URLSearchParams();
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.offset) query.append("offset", params.offset.toString());
    if (params?.action_type) query.append("action_type", params.action_type);

    // Format dates as ISO date-time if they are just YYYY-MM-DD
    if (params?.from_date) {
      const fromDate = params.from_date.includes("T")
        ? params.from_date
        : `${params.from_date}T00:00:00Z`;
      query.append("from_date", fromDate);
    }
    if (params?.to_date) {
      const toDate = params.to_date.includes("T")
        ? params.to_date
        : `${params.to_date}T23:59:59Z`;
      query.append("to_date", toDate);
    }

    const response = await apiClient.get<unknown>(
      `/agents/actions/resolved?${query.toString()}`
    );

    return extractArray<AgentAction>(response, "actions");
  },

  /**
   * List pending or active alerts generated by agents
   */
  getAlerts: async (params?: {
    alert_status?: AlertStatus;
    limit?: number;
  }): Promise<AgentAlert[]> => {
    const query = new URLSearchParams();
    if (params?.alert_status) query.append("alert_status", params.alert_status);
    if (params?.limit) query.append("limit", params.limit.toString());

    const response = await apiClient.get<unknown>(
      `/agents/alerts?${query.toString()}`
    );

    return extractArray<AgentAlert>(response, "alerts");
  },

  /**
   * Manually trigger a morning rounds analysis for the organization.
   * Returns a cycle_id for the thought stream.
   */
  triggerRounds: async (): Promise<string> => {
    return apiClient.post<string>("/agents/trigger-rounds");
  },

  /**
   * Helper to create the EventSource URL for real-time streaming
   */
  getStreamUrl: (cycleId: string): string => {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api/v1";
    return `${baseUrl}/agents/stream/${cycleId}`;
  },

  /**
   * Get Agent Settings (Name, Voice, etc.)
   */
  getSettings: async (): Promise<AgentSettings> => {
    return apiClient.get<AgentSettings>("/settings/agent");
  },

  /**
   * Update Agent Settings
   */
  updateSettings: async (
    settings: AgentSettingsUpdate
  ): Promise<AgentSettings> => {
    return apiClient.put<AgentSettings, AgentSettingsUpdate>(
      "/settings/agent",
      settings
    );
  },

  /**
   * Reset Agent Settings
   */
  resetSettings: async (): Promise<{
    success: boolean;
    message: string;
    settings: AgentSettings;
  }> => {
    return apiClient.post("/settings/agent/reset");
  },

  /**
   * Update agent configuration (e.g., diseases to monitor)
   */
  updateConfig: async (diseases: string[]): Promise<AgentConfigResponse> => {
    return apiClient.patch<AgentConfigResponse, string[]>(
      "/agents/config",
      diseases
    );
  },

  /**
   * Manually mark an agent action as resolved.
   */
  resolveAction: async (actionId: string, reason: string): Promise<void> => {
    return apiClient.post(
      `/agents/actions/${actionId}/resolve?reason=${encodeURIComponent(reason)}`
    );
  },
};
