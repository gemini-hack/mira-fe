import { apiClient } from "../api-client";

/**
 * Interface Definitions based on Swagger docs
 */
export interface Team {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  member_count: number;
  patient_count: number;
  created_at: string;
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

// Add this interface to define what the invitation response looks like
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

export interface TeamDetailResponse {
  status: string;
  status_code: number;
  message: string;
  data: Team;
}

export interface CreateTeamDTO {
  name: string;
  description?: string;
}

// NEW: Interface for the Invitation payload
export interface InviteWorkerDTO {
  email: string;
  first_name?: string;
  last_name?: string;
  role?: string; // Adjust based on your specific backend roles
}

/**
 * Teams API Service
 */
export const teamsApi = {
  listTeamsRaw: async (): Promise<TeamsResponse> => {
    const response = await apiClient.get<TeamsResponse>("/teams");
    return response;
  },

  listTeams: async (): Promise<Team[]> => {
    const response = await apiClient.get<TeamsResponse>("/teams");
    return response.data.teams;
  },

  getTeamDetails: async (teamId: string): Promise<Team> => {
    const response = await apiClient.get<TeamDetailResponse>(
      `/teams/${teamId}`
    );
    return response.data;
  },

  createTeam: async (data: CreateTeamDTO): Promise<Team> => {
    const response = await apiClient.post<TeamDetailResponse>("/teams", data);
    return response.data;
  },

  updateTeam: async (
    teamId: string,
    data: Partial<CreateTeamDTO>
  ): Promise<Team> => {
    const response = await apiClient.patch<TeamDetailResponse>(
      `/teams/${teamId}`,
      data
    );
    return response.data;
  },

  deleteTeam: (teamId: string) => apiClient.delete(`/teams/${teamId}`),

  /**
   * Invite new worker to team
   * POST /api/v1/teams/{team_id}/invitations
   */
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
