// lib/api/auth.ts
import { apiClient } from "../api-client";

/* -------------------- Signup -------------------- */
export interface SignupRequest {
  organization_name: string;
  organization_type: string;
  owner_email: string;
  owner_first_name: string;
  owner_last_name: string;
  owner_password: string;
  phone: string;
}

export interface SignupResponse {
  status: "success";
  status_code: 201;
  message: string;
  data: {
    organization_id: string;
    user_id: string;
  };
}

/* -------------------- Verify Email -------------------- */
export interface VerifyEmailResponse {
  status: "success";
  status_code: number;
  message: string;
  data: Record<string, unknown>;
}

/* -------------------- Resend Verification -------------------- */
export interface ResendVerificationRequest {
  email: string;
}

export interface ResendVerificationResponse {
  status: "success";
  status_code: number;
  message: string;
}

/* -------------------- Login -------------------- */
export interface LoginRequest {
  email: string;
  password: string;
}

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: string;
  is_active: boolean;
  email_verified: boolean;
  created_at: string;
  last_login_at: string;
  organization: {
    id: string;
    name: string;
    type: string;
    email: string;
    phone: string;
    license_number: string | null;
    is_active: boolean;
    is_onboarded: boolean;
    disease_specializations: string[];
    created_at: string;
  };
}

export interface LoginResponse {
  status: "success";
  status_code: 200;
  message: string;
  data: {
    access_token: string;
    refresh_token: string;
    user: User;
  };
}

/* -------------------- Refresh -------------------- */
export interface RefreshResponse {
  status: "success";
  status_code: number;
  message: string;
  data: {
    access_token: string;
  };
}

/* -------------------- Logout -------------------- */
export interface LogoutRequest {
  refresh_token: string;
  logout_all?: boolean;
}

export interface LogoutResponse {
  message: string;
}

/* -------------------- Forgot Password -------------------- */
export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  status: "success";
  status_code: number;
  message: string;
}

/* -------------------- Reset Password -------------------- */
export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

export interface ResetPasswordResponse {
  status: "success";
  status_code: number;
  message: string;
}

/* -------------------- Accept Invite -------------------- */
export interface AcceptInviteRequest {
  token: string;
  password: string;
}

export interface AcceptInviteResponse {
  status: "success";
  status_code: 200;
  message: string;
  data: {
    access_token: string;
    refresh_token: string;
    user: User;
  };
}

/* -------------------- Auth API -------------------- */
export const authApi = {
  /* Public */
  signup: (data: SignupRequest) =>
    apiClient.postNoAuth<SignupResponse, SignupRequest>("/auth/register", data),

  login: (data: LoginRequest) =>
    apiClient.postNoAuth<LoginResponse, LoginRequest>("/auth/login", data),

  verifyEmail: (token: string) =>
    apiClient.get<VerifyEmailResponse>(
      `/auth/verify?token=${encodeURIComponent(token)}`
    ),
  acceptInvite: (data: AcceptInviteRequest) =>
    apiClient.postNoAuth<AcceptInviteResponse, AcceptInviteRequest>(
      "/auth/accept-invite",
      data
    ),

  resendVerification: (data: ResendVerificationRequest) =>
    apiClient.postNoAuth<ResendVerificationResponse, ResendVerificationRequest>(
      "/auth/resend-verification",
      data
    ),

  forgotPassword: (data: ForgotPasswordRequest) =>
    apiClient.postNoAuth<ForgotPasswordResponse, ForgotPasswordRequest>(
      "/auth/forgot-password",
      data
    ),

  resetPassword: (data: ResetPasswordRequest) =>
    apiClient.postNoAuth<ResetPasswordResponse, ResetPasswordRequest>(
      "/auth/reset-password",
      data
    ),

  /* Token lifecycle */
  refresh: (refreshToken: string) =>
    apiClient.postNoAuth<RefreshResponse, { refresh_token: string }>(
      "/auth/refresh",
      { refresh_token: refreshToken }
    ),

  logout: (data: LogoutRequest) =>
    apiClient.post<LogoutResponse, LogoutRequest>("/auth/logout", data),
};
