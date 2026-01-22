import { useEffect } from "react";
import { useAuthStore } from "../stores/auth-store";
import { refreshAccessToken } from "../lib/api-client";

export function useAuthBootstrap() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  useEffect(() => {
    // If user is not authenticated, do nothing
    // (no refresh token available)
    if (!isAuthenticated) return;

    refreshAccessToken().catch(() => {
      // Refresh token invalid / expired
      clearAuth();
    });
  }, [isAuthenticated, clearAuth]);
}
