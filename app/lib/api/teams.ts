import { apiClient } from "../api-client";
import { Patient } from "./patients"; // Assuming Patient interface is exported from patients.ts

/**
 * Interface Definitions
 */
export interface TeamMember {
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: "doctor" | "nurse" | "admin" | string;
  joined_at: string;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  member_count: number;
  patient_count: number;
  created_at: string;
}

export interface TeamDetail extends Team {
  members: TeamMember[];
}

export interface TeamsResponse {
  status: string;
  status_code: number;
  message: string;
  data: {
    teams: Team[];
    total: number;
    skip: number;
    limit: number;
  };
}

export interface TeamDetailResponse {
  status: string;
  status_code: number;
  message: string;
  data: TeamDetail;
}

export interface TeamPatientsResponse {
  status: string;
  status_code: number;
  message: string;
  data: {
    items: Patient[];
    total: number;
    page: number;
    size: number;
  };
}

export interface InvitationResponse {
  status: string;
  status_code: number;
  message: string;
  data: {
    id: string;
    email: string;
    team_id: string;
    status: string;
    created_at: string;
  };
}

export interface CreateTeamDTO {
  name: string;
  description?: string;
}

export interface InviteWorkerDTO {
  email: string;
  first_name?: string;
  last_name?: string;
  role?: string;
}

/**
 * Teams API Service
 */
export const teamsApi = {
  listTeamsRaw: async (): Promise<TeamsResponse> => {
    return await apiClient.get<TeamsResponse>("/teams");
  },

  listTeams: async (): Promise<Team[]> => {
    const response = await apiClient.get<TeamsResponse>("/teams");
    return response.data.teams;
  },

  getTeamDetails: async (teamId: string): Promise<TeamDetail> => {
    const response = await apiClient.get<TeamDetailResponse>(
      `/teams/${teamId}`
    );
    return response.data;
  },

  // --- NEW ENDPOINT: List Team Patients ---
  listTeamPatients: async (
    teamId: string,
    skip: number = 0,
    limit: number = 50
  ): Promise<TeamPatientsResponse> => {
    const query = new URLSearchParams({
      skip: skip.toString(),
      limit: limit.toString(),
    }).toString();

    return await apiClient.get<TeamPatientsResponse>(
      `/teams/${teamId}/patients?${query}`
    );
  },

  createTeam: async (data: CreateTeamDTO): Promise<TeamDetail> => {
    const response = await apiClient.post<TeamDetailResponse>("/teams", data);
    return response.data;
  },

  updateTeam: async (
    teamId: string,
    data: Partial<CreateTeamDTO>
  ): Promise<TeamDetail> => {
    const response = await apiClient.patch<TeamDetailResponse>(
      `/teams/${teamId}`,
      data
    );
    return response.data;
  },

  deleteTeam: (teamId: string) => apiClient.delete(`/teams/${teamId}`),

  inviteWorker: async (
    teamId: string,
    data: InviteWorkerDTO
  ): Promise<InvitationResponse> => {
    return apiClient.post(`/teams/${teamId}/invitations`, data);
  },

  addMember: (teamId: string, email: string) =>
    apiClient.post(`/teams/${teamId}/members`, { email }),

  removeMember: (teamId: string, userId: string) =>
    apiClient.delete(`/teams/${teamId}/members/${userId}`),

  assignPatient: (teamId: string, patientId: string) =>
    apiClient.post(`/teams/${teamId}/patients`, {
      patient_id: patientId,
    }),

  unassignPatient: (teamId: string, patientId: string) =>
    apiClient.delete(`/teams/${teamId}/patients/${patientId}`),
};
