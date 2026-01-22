"use client";

import { useState, FormEvent, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import AuthInput from "@/components/auth/auth-input";
import Button from "@/components/ui/button";
import { authApi, ResetPasswordRequest } from "@/app/lib/api/auth";
import { ApiError } from "@/app/lib/api-client";

function ResetPasswordFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token");

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  /* -------------------- Reset Password Mutation -------------------- */
  const resetPasswordMutation = useMutation<
    { status: "success"; status_code: number; message: string },
    ApiError,
    ResetPasswordRequest
  >({
    mutationFn: authApi.resetPassword,
    onSuccess: () => {
      router.push("/login?reset=success");
    },
    onError: (error) => {
      setErrors({
        general: error.message || "Failed to reset password. Please try again.",
      });
    },
  });

  /* -------------------- Validation -------------------- */
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.password) {
      newErrors.password = "New password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (formData.confirmPassword !== formData.password) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* -------------------- Handlers -------------------- */
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!token) {
      setErrors({ general: "Invalid or missing reset token" });
      return;
    }

    if (!validateForm()) return;

    resetPasswordMutation.mutate({
      token,
      new_password: formData.password,
    });
  };

  /* -------------------- Show error if no token -------------------- */
  if (!token && errors.general) {
    return (
      <div className="flex flex-col items-center justify-start min-h-screen pt-32 w-full animate-in fade-in duration-500 px-4">
        <div className="w-full max-w-sm text-center">
          <h1 className="text-2xl font-bold text-text-primary mb-4">
            Invalid Reset Link
          </h1>
          <p className="text-text-secondary mb-6">{errors.general}</p>
          <Button onClick={() => router.push("/forgot-password")}>
            Request New Reset Link
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-start min-h-screen pt-32 w-full animate-in fade-in duration-500 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-text-primary mb-2">
            Reset Password
          </h1>
          <p className="text-text-secondary text-sm">
            Please enter and confirm your new password below.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <AuthInput
            label="New Password"
            type="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => {
              setFormData({ ...formData, password: e.target.value });
              if (errors.password) {
                setErrors({ ...errors, password: "" });
              }
            }}
            error={errors.password}
          />

          <AuthInput
            label="Confirm New Password"
            type="password"
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={(e) => {
              setFormData({ ...formData, confirmPassword: e.target.value });
              if (errors.confirmPassword) {
                setErrors({ ...errors, confirmPassword: "" });
              }
            }}
            error={errors.confirmPassword}
          />

          {errors.general && (
            <p className="text-sm text-red-500 text-center">{errors.general}</p>
          )}

          {resetPasswordMutation.isError && !errors.general && (
            <p className="text-sm text-red-500 text-center">
              {resetPasswordMutation.error.message}
            </p>
          )}

          <div className="pt-4">
            <Button
              type="submit"
              isLoading={resetPasswordMutation.isPending}
              disabled={!token}
            >
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordForm() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-text-secondary">Loading reset form...</p>
        </div>
      }
    >
      <ResetPasswordFormContent />
    </Suspense>
  );
}
