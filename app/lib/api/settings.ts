import { apiClient } from "../api-client";

/* -------------------- Phone Settings Interfaces -------------------- */

export interface PhoneStatus {
  enabled: boolean;
  phone_number: string;
  provisioned_at: string;
  sip_trunk_id: string;
  status: "active" | "disabled" | "pending";
}

// Fixed 'any' by using 'unknown' or a specific shape
export interface PhoneCapabilities {
  voice?: boolean;
  sms?: boolean;
  mms?: boolean;
  [key: string]: unknown; // Safer than 'any'
}

export interface AvailableNumber {
  phone_number: string;
  friendly_name: string;
  locality: string;
  region: string;
  capabilities: PhoneCapabilities;
}

export interface AvailableNumbersResponse {
  numbers: AvailableNumber[];
}

export interface ProvisionPhoneResponse {
  success: boolean;
  phone_number: string;
  sip_trunk_id: string;
}

export interface ProvisionPhoneDTO {
  phone_number: string;
}

/* -------------------- Agent Settings Interfaces -------------------- */

export interface AgentSettings {
  enabled: boolean;
  agent_name: string;
  greeting: string;
  voice_style: string;
  language: string;
  available_voice_styles: string[];
}

export interface UpdateAgentDTO {
  enabled?: boolean;
  agent_name?: string;
  greeting?: string;
  voice_style?: string;
  language?: string;
}

/* -------------------- API Endpoints -------------------- */

export const settingsApi = {
  /**
   * PHONE SETTINGS
   */

  getPhoneStatus: async () => {
    return await apiClient.get<PhoneStatus>("/settings/phone");
  },

  searchAvailableNumbers: async (params: {
    country?: string;
    area_code?: string;
    limit?: number;
  }) => {
    const searchParams = new URLSearchParams();
    if (params.country) searchParams.append("country", params.country);
    if (params.area_code) searchParams.append("area_code", params.area_code);
    if (params.limit) searchParams.append("limit", params.limit.toString());

    return await apiClient.get<AvailableNumbersResponse>(
      `/settings/phone/available-numbers?${searchParams.toString()}`
    );
  },

  provisionPhone: async (data: ProvisionPhoneDTO) => {
    return await apiClient.post<ProvisionPhoneResponse>(
      "/settings/phone/provision",
      data
    );
  },

  disablePhone: async () => {
    // Replaced {} with null or a defined type if the backend expects an empty body
    return await apiClient.post<{ success: boolean; message: string }>(
      "/settings/phone/disable",
      null
    );
  },

  /**
   * AGENT SETTINGS
   */

  getAgentSettings: async () => {
    return await apiClient.get<AgentSettings>("/settings/agent");
  },

  updateAgentSettings: async (data: UpdateAgentDTO) => {
    return await apiClient.put<AgentSettings>("/settings/agent", data);
  },

  resetAgentSettings: async () => {
    return await apiClient.post<{
      success: boolean;
      message: string;
      settings: AgentSettings;
    }>("/settings/agent/reset", null);
  },
};
