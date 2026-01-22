// hooks/use-auth.ts
import { useMutation, UseMutationResult } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { authApi, LoginRequest, LoginResponse } from "@/app/lib/api/auth";
import { useAuthStore } from "../stores/auth-store";
import { ApiError } from "../lib/api-client";

/**
 * Signup hook
 * No token is returned on signup (email verification required)
 */
export function useSignup() {
  const router = useRouter();

  return useMutation({
    mutationFn: authApi.signup,
    onSuccess: () => {
      router.push("/login");
    },
  });
}

/**
 * Login hook
 * Token is returned here
 */
export function useLogin(): UseMutationResult<
  LoginResponse,
  ApiError,
  LoginRequest
> {
  const router = useRouter();

  return useMutation<LoginResponse, ApiError, LoginRequest>({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      useAuthStore.getState().setAuth({
        accessToken: data.data.access_token,
        refreshToken: data.data.refresh_token,
        user: data.data.user,
      });
      router.push("/dashboard");
    },
  });
}

/**
 * Logout hook
 */
export function useLogout() {
  const router = useRouter();
  const refreshToken = useAuthStore.getState().refreshToken;

  return useMutation({
    mutationFn: () =>
      authApi.logout({ refresh_token: refreshToken!, logout_all: false }),
    onSuccess: () => {
      useAuthStore.getState().clearAuth();
      router.push("/login");
    },
  });
}
