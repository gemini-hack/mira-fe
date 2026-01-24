import { useEffect } from "react";
import { useAuthStore } from "../stores/auth-store";
import { refreshAccessToken } from "../lib/api-client";

/**
 * Helper function to check if a JWT token is expired
 */
function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const exp = payload.exp * 1000;
    return Date.now() >= exp - 30000;
  } catch {
    return true;
  }
}

/**
 * useAuthBootstrap
 * This hook runs once on app load to check if the persisted access token
 * is expired, and only refreshes it if necessary.
 */
export function useAuthBootstrap() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  useEffect(() => {
    if (!user || !accessToken) return;

    // Only refresh if the token is actually expired
    if (isTokenExpired(accessToken)) {
      refreshAccessToken().catch(() => {
        clearAuth();
      });
    } else {
    }
  }, [user, accessToken, clearAuth]);
}
