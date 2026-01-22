import { useEffect } from "react";
import { useAuthStore } from "../stores/auth-store";
import { refreshAccessToken } from "../lib/api-client";

/**
 * useAuthBootstrap
 * This hook runs once on app load to ensure the persisted access token
 * is still valid, or refreshes it immediately if it's not.
 */
export function useAuthBootstrap() {
  // We check for the 'user' instead of 'isAuthenticated'
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  useEffect(() => {
    if (!user) return;

    refreshAccessToken().catch(() => {
      clearAuth();
    });
  }, [user, clearAuth]);
}
