import { apiClient } from "../api-client";

/**
 * TypeScript Interfaces based on API documentation
 */
export interface Worker {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  status: "active" | "inactive" | "pending";
  role: string;
  created_at: string;
}

// The standard envelope for your API responses
export interface ApiResponse<T> {
  status: string;
  status_code: number;
  message: string;
  data: T;
}

export interface InviteWorkerDTO {
  email: string;
  role?: string;
  team_id?: string;
  first_name?: string;
  last_name?: string;
}

export interface WorkerInvitation {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  team_id: string;
  team_name: string;
  status: "pending" | "expired" | "revoked" | "accepted";
  expires_at: string;
  created_at: string;
}

// Response type for listWorkers endpoint
export interface WorkersListResponse {
  status: string;
  status_code: number;
  message: string;
  data: {
    workers: Worker[];
    total: number;
    skip: number;
    limit: number;
  };
}

export const workersApi = {
  /**
   * POST /api/v1/workers/invite
   * Invites a new worker to the organization
   */
  inviteWorker: async (data: InviteWorkerDTO) => {
    return await apiClient.post("/workers/invite", data);
  },

  /**
   * GET /api/v1/workers
   * Lists all workers in the organization
   * Returns the full API response envelope with workers nested inside
   */
  listWorkers: async (): Promise<WorkersListResponse> => {
    return await apiClient.get<WorkersListResponse>("/workers");
  },

  /**
   * GET /api/v1/workers/invitations
   * Lists all sent invitations and their statuses
   */
  listInvitations: async () => {
    return await apiClient.get<WorkerInvitation[]>("/workers/invitations");
  },

  /**
   * DELETE /api/v1/workers/invitations/{invitation_id}
   * Revokes a pending worker invitation
   */
  revokeInvitation: async (invitationId: string) => {
    return await apiClient.delete(`/workers/invitations/${invitationId}`);
  },

  /**
   * GET /api/v1/workers/{worker_id}/caseload
   * Retrieves the specific patients assigned to a worker
   */
  getWorkerCaseload: async (workerId: string) => {
    return await apiClient.get(`/workers/${workerId}/caseload`);
  },

  /**
   * PATCH /api/v1/workers/{worker_id}/status
   * Updates a worker's status (e.g., Active/Inactive)
   */
  updateWorkerStatus: async (
    workerId: string,
    isActive: boolean // Change type to boolean
  ) => {
    // The API doc shows is_active is a query parameter (path?is_active=true)
    return await apiClient.patch(
      `/workers/${workerId}/status?is_active=${isActive}`,
      {}
    );
  },

  /**
   * GET /api/v1/workers/dashboard/stats
   * Returns dashboard statistics scoped to the requesting user's role
   */
  getDashboardStats: async (): Promise<{
    total_patients: number;
    needs_attention: number;
    pending_actions: number;
    resolved_today: number;
  }> => {
    try {
      return await apiClient.get<{
        total_patients: number;
        needs_attention: number;
        pending_actions: number;
        resolved_today: number;
      }>("/workers/dashboard/stats");
    } catch (error) {
      // Clean error message similar to getAdminAnalytics
      let cleanMessage = "Failed to load worker dashboard stats";

      if (error instanceof Error) {
        cleanMessage = error.message
          .replace(/^\[.*?\]\s*/, "")
          .replace(/^\d+:\s*/, "")
          .trim();
      }

      throw new Error(cleanMessage);
    }
  },
};
