import { useAuthStore } from "../stores/auth-store";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

/* -------------------- Custom API Error -------------------- */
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
    const errorMessage =
      typeof data === "object" &&
      data !== null &&
      ("message" in data || "error" in data)
        ? (data as { message?: string; error?: string }).message ||
          (data as { error?: string }).error ||
          "An error occurred"
        : "An error occurred";

    throw new ApiError(response.status, errorMessage, data);
  }

  return data as T;
}

/* -------------------- Refresh token -------------------- */
export async function refreshAccessToken(): Promise<string> {
  const { refreshToken, updateAccessToken, clearAuth } =
    useAuthStore.getState();

  if (!refreshToken) {
    clearAuth();
    throw new ApiError(401, "No refresh token available");
  }

  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

  const data = await handleResponse<{
    data: {
      access_token: string;
    };
  }>(response);

  updateAccessToken(data.data.access_token);
  return data.data.access_token;
}

/* -------------------- Single-flight refresh -------------------- */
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

  if (response.status === 401) {
    try {
      const newToken = await getFreshAccessToken();
      headers.set("Authorization", `Bearer ${newToken}`);

      response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });
    } catch {
      clearAuth();
      throw new ApiError(401, "Session expired");
    }
  }

  return response;
}

/* -------------------- Public POST (no auth) -------------------- */
async function postNoAuth<T, B = unknown>(
  endpoint: string,
  body?: B,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...options?.headers },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...options,
  });

  return handleResponse<T>(response);
}

/* -------------------- API Client -------------------- */
export const apiClient = {
  get: async <T>(endpoint: string, options?: RequestInit): Promise<T> => {
    const response = await authorizedFetch(endpoint, {
      method: "GET",
      headers: { "Content-Type": "application/json", ...options?.headers },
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

  postNoAuth,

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
      headers: { "Content-Type": "application/json", ...options?.headers },
      ...options,
    });
    return handleResponse<T>(response);
  },
};
