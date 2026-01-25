import { apiClient } from "../api-client";

/**
 * Interface Definitions based on Swagger docs
 */
export interface Team {
  id: string;
  name: string;
  description?: string;
  workerCount?: number;
  created_at?: string;
}

export interface TeamMember {
  user_id: string;
  role?: string;
  joined_at?: string;
}

export interface CreateTeamDTO {
  name: string;
  description?: string;
}

/**
 * Teams API Service
 */
export const teamsApi = {
  // POST /api/v1/teams - Create a team
  createTeam: (data: CreateTeamDTO) => apiClient.post<Team>("/teams", data),

  // GET /api/v1/teams - List all teams
  listTeams: () => apiClient.get<Team[]>("/teams"),

  // GET /api/v1/teams/{team_id} - Get team details
  getTeamDetails: (teamId: string) => apiClient.get<Team>(`/teams/${teamId}`),

  // PATCH /api/v1/teams/{team_id} - Update team
  updateTeam: (teamId: string, data: Partial<CreateTeamDTO>) =>
    apiClient.patch<Team>(`/teams/${teamId}`, data),

  // DELETE /api/v1/teams/{team_id} - Delete team
  deleteTeam: (teamId: string) => apiClient.delete(`/teams/${teamId}`),

  // POST /api/v1/teams/{team_id}/members - Add member to team
  addMember: (teamId: string, email: string) =>
    apiClient.post(`/teams/${teamId}/members`, { email }),

  // DELETE /api/v1/teams/{team_id}/members/{user_id} - Remove member from team
  removeMember: (teamId: string, userId: string) =>
    apiClient.delete(`/teams/${teamId}/members/${userId}`),

  // POST /api/v1/teams/{team_id}/patients - Assign patient to team
  assignPatient: (teamId: string, patientId: string) =>
    apiClient.post(`/teams/${teamId}/patients`, { patient_id: patientId }),

  // POST /api/v1/teams/{team_id}/patients/bulk - Bulk assign patients to team
  bulkAssignPatients: (teamId: string, patientIds: string[]) =>
    apiClient.post(`/teams/${teamId}/patients/bulk`, {
      patient_ids: patientIds,
    }),

  // DELETE /api/v1/teams/{team_id}/patients/{patient_id} - Unassign patient from team
  unassignPatient: (teamId: string, patientId: string) =>
    apiClient.delete(`/teams/${teamId}/patients/${patientId}`),
};
