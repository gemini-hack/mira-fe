import { useAuthStore } from "../stores/auth-store";
import { authApi } from "./api/auth";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

/* -------------------- Types & Interfaces -------------------- */
export interface ApiErrorResponse {
  message?: string;
  error?: string;
  [key: string]: unknown;
}

export class ApiError<T = unknown> extends Error {
  public status: number;
  public data?: T;
  constructor(status: number, message: string, data?: T) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

/* -------------------- Response handler -------------------- */
async function handleResponse<T>(response: Response): Promise<T> {
  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    let errorMessage = "An error occurred";

    if (data && typeof data === "object") {
      const errorData = data as ApiErrorResponse;
      errorMessage = errorData.message || errorData.error || errorMessage;
    }

    throw new ApiError(response.status, errorMessage, data);
  }

  return data as T;
}

/* -------------------- Refresh logic -------------------- */
export async function refreshAccessToken(): Promise<string> {
  const { refreshToken, updateAccessToken, clearAuth } =
    useAuthStore.getState();

  console.warn("🔄 Attempting to refresh token...");

  if (!refreshToken) {
    clearAuth();
    throw new ApiError(401, "No refresh token available");
  }

  try {
    console.warn(
      "📤 Sending refresh request with token:",
      refreshToken.substring(0, 20) + "..."
    );
    const response = await authApi.refresh(refreshToken);
    const newToken = response.data.access_token;

    updateAccessToken(newToken);
    return newToken;
  } catch (error) {
    // Only clear auth if it's specifically a 401 error
    if (error instanceof ApiError && error.status === 401) {
      clearAuth();
    }

    throw error;
  }
}

let refreshPromise: Promise<string> | null = null;

async function getFreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

/* -------------------- Authorized fetch -------------------- */
async function authorizedFetch(
  endpoint: string,
  options: RequestInit
): Promise<Response> {
  const { accessToken, clearAuth } = useAuthStore.getState();
  const headers = new Headers(options.headers);

  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  let response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Only try to refresh if we get a 401 AND it's not the refresh endpoint itself
  if (response.status === 401 && !endpoint.includes("/auth/refresh")) {
    console.warn("⚠️ Got 401, attempting token refresh...");
    try {
      const newToken = await getFreshAccessToken();
      headers.set("Authorization", `Bearer ${newToken}`);

      response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (response.ok) {
      }
    } catch {
      clearAuth();
      throw new ApiError(401, "Session expired");
    }
  }

  return response;
}

/* -------------------- API Client Export -------------------- */
export const apiClient = {
  get: async <T>(endpoint: string, options?: RequestInit): Promise<T> => {
    const response = await authorizedFetch(endpoint, {
      method: "GET",
      ...options,
    });
    return handleResponse<T>(response);
  },

  post: async <T, B = unknown>(
    endpoint: string,
    body?: B,
    options?: RequestInit
  ): Promise<T> => {
    const response = await authorizedFetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...options?.headers },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...options,
    });
    return handleResponse<T>(response);
  },

  patch: async <T, B = unknown>(
    endpoint: string,
    body?: B,
    options?: RequestInit
  ): Promise<T> => {
    const response = await authorizedFetch(endpoint, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...options?.headers },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...options,
    });
    return handleResponse<T>(response);
  },

  postNoAuth: async <T, B = unknown>(
    endpoint: string,
    body?: B,
    options?: RequestInit
  ): Promise<T> => {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...options?.headers },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...options,
    });
    return handleResponse<T>(response);
  },

  put: async <T, B = unknown>(
    endpoint: string,
    body?: B,
    options?: RequestInit
  ): Promise<T> => {
    const response = await authorizedFetch(endpoint, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...options?.headers },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...options,
    });
    return handleResponse<T>(response);
  },

  delete: async <T>(endpoint: string, options?: RequestInit): Promise<T> => {
    const response = await authorizedFetch(endpoint, {
      method: "DELETE",
      ...options,
    });
    return handleResponse<T>(response);
  },
};
