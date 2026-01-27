import { useAuthStore } from "../stores/auth-store";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api/v1";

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
  const contentType = response.headers.get("content-type");

  try {
    // Only attempt to parse if there is content and it's JSON
    if (response.status !== 204 && contentType?.includes("application/json")) {
      data = await response.json();
    } else if (response.status !== 204) {
      data = await response.text();
    }
  } catch (e) {
    console.error("[apiClient] Failed to parse response body:", e);
    data = null;
  }

  if (!response.ok) {
    let errorMessage = `Error: ${response.status} ${response.statusText}`;

    if (data && typeof data === "object") {
      const errorData = data as ApiErrorResponse;
      errorMessage = errorData.message || errorData.error || errorMessage;
    }

    throw new ApiError(response.status, errorMessage, data);
  }

  // CRITICAL FIX: If success but data is null, return empty object as T
  // to prevent UI crashes. We use type assertion to satisfy the generic T.
  return (data === null ? {} : data) as T;
}

/* -------------------- Refresh logic -------------------- */
export async function refreshAccessToken(): Promise<string> {
  const { refreshToken, updateAccessToken, clearAuth } =
    useAuthStore.getState();

  if (!refreshToken) {
    clearAuth();
    throw new ApiError(401, "No refresh token available");
  }

  try {
    // FIX: Using native fetch to avoid circular dependency with authApi
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!response.ok) {
      throw new Error(`Refresh failed with status: ${response.status}`);
    }

    const result = (await response.json()) as {
      data?: { access_token?: string };
      access_token?: string;
    };

    // Check both common nesting patterns: result.data.access_token or result.access_token
    const newToken = result?.data?.access_token || result?.access_token;

    if (!newToken) {
      throw new Error("New access token not found in refresh response");
    }

    updateAccessToken(newToken);
    return newToken;
  } catch (error) {
    console.error("[apiClient] Token refresh critical failure:", error);
    clearAuth();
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

  // Handle 401 Unauthorized - attempt token refresh
  if (response.status === 401 && !endpoint.includes("/auth/refresh")) {
    try {
      const newToken = await getFreshAccessToken();
      headers.set("Authorization", `Bearer ${newToken}`);

      // Retry the original request with the new token
      response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });
    } catch (err) {
      console.error("[apiClient] Auth refresh retry failed:", err);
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

  postFormData: async <T>(
    endpoint: string,
    formData: FormData,
    options?: RequestInit
  ): Promise<T> => {
    const response = await authorizedFetch(endpoint, {
      method: "POST",
      // IMPORTANT: No 'Content-Type' header here
      body: formData,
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
