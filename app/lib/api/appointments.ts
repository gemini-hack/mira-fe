import { apiClient } from "../api-client";
import { ApiResponse } from "./workers";

/* -------------------- Types & Interfaces -------------------- */

export interface Appointment {
  id: string;
  patient_id: string;
  patient_name: string;
  worker_id: string;
  worker_name: string;
  appointment_date: string; // Used by existing DTOs
  scheduled_time?: string; // Matching the 'resolved' schema
  status: "scheduled" | "completed" | "no-show" | "cancelled";
  notes?: string;
  reason?: string;
  visit_mode?: "in_person" | "telehealth";
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

// Updated to match actual API schema
export interface CreateAppointmentDTO {
  patient_id: string;
  provider_id: string;
  scheduled_time: string;
  appointment_type: string;
  visit_mode: "in_person" | "telehealth";
  notes?: string;
}

/* -------------------- Appointments API Service -------------------- */

export const appointmentsApi = {
  /** POST /api/v1/appointments */
  create: async (data: CreateAppointmentDTO) => {
    const response = await apiClient.post<ApiResponse<Appointment>>(
      "/appointments",
      data
    );
    return response.data;
  },

  /** GET /api/v1/appointments */
  list: async (params?: {
    worker_id?: string;
    status?: string;
  }): Promise<PaginatedResponse<Appointment>> => {
    const searchParams = new URLSearchParams();
    if (params?.worker_id) searchParams.append("worker_id", params.worker_id);
    if (params?.status) searchParams.append("status", params.status);
    const query = searchParams.toString() ? `?${searchParams.toString()}` : "";

    const response = await apiClient.get<
      ApiResponse<PaginatedResponse<Appointment>>
    >(`/appointments${query}`);

    // Return the inner data which is PaginatedResponse<Appointment>
    return response.data;
  },

  /** * GET /api/v1/appointments/resolved
   * List resolved (completed) cases with pagination
   */
  listResolved: async (params?: { skip?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.skip !== undefined)
      searchParams.append("skip", params.skip.toString());
    if (params?.limit !== undefined)
      searchParams.append("limit", params.limit.toString());
    const query = searchParams.toString() ? `?${searchParams.toString()}` : "";

    const response = await apiClient.get<
      ApiResponse<PaginatedResponse<Appointment>>
    >(`/appointments/resolved${query}`);
    // Based on your Swagger output, the data is inside response.data
    return response.data;
  },

  /** GET /api/v1/appointments/{id} */
  getById: async (id: string) => {
    const response = await apiClient.get<ApiResponse<Appointment>>(
      `/appointments/${id}`
    );
    return response.data;
  },

  /** PATCH /api/v1/appointments/{id} */
  update: async (id: string, data: Partial<CreateAppointmentDTO>) => {
    const response = await apiClient.patch<ApiResponse<Appointment>>(
      `/appointments/${id}`,
      data
    );
    return response.data;
  },

  /** DELETE /api/v1/appointments/{id} */
  cancel: async (id: string) => {
    return await apiClient.delete(`/appointments/${id}`);
  },

  /** POST /api/v1/appointments/{id}/mark-no-show */
  markNoShow: async (id: string) => {
    const response = await apiClient.post<ApiResponse<Appointment>>(
      `/appointments/${id}/mark-no-show`,
      {}
    );
    return response.data;
  },

  /** POST /api/v1/appointments/{id}/complete */
  markCompleted: async (id: string) => {
    const response = await apiClient.post<ApiResponse<Appointment>>(
      `/appointments/${id}/complete`,
      {}
    );
    return response.data;
  },
};
