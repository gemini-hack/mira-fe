"use client";

import React, { useState, FormEvent, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import {
  ShieldCheck,
  AlertCircle,
  ArrowLeft,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import Link from "next/link";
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
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  /* -------------------- Reset Password Mutation -------------------- */
  const resetPasswordMutation = useMutation<
    { status: "success"; status_code: number; message: string },
    ApiError,
    ResetPasswordRequest
  >({
    mutationFn: authApi.resetPassword,
    onSuccess: () => {
      // Redirect to login with a success flag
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

  /* -------------------- Handler -------------------- */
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

  /* -------------------- Error View (No Token) -------------------- */
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-10 rounded-4xl shadow-2xl max-w-md w-full text-center animate-in fade-in zoom-in duration-500">
          <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Invalid Link
          </h1>
          <p className="text-gray-500 mb-8">
            This password reset link is invalid or has expired. Please request a
            new one.
          </p>
          <Button
            onClick={() => router.push("/forgot-password")}
            className="w-full"
          >
            Request New Link
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-10 rounded-4xl shadow-2xl max-w-md w-full animate-in fade-in zoom-in duration-500 relative">
        <Link
          href="/login"
          className="absolute top-6 left-6 text-gray-400 hover:text-[#1A237E] transition-colors flex items-center gap-1 text-sm font-medium"
        >
          <ArrowLeft size={16} /> Cancel
        </Link>

        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-blue-50 text-[#1A237E] rounded-3xl flex items-center justify-center mx-auto mb-6">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            New Password
          </h1>
          <p className="text-sm text-gray-500">
            Please enter and confirm your new secure password below.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <AuthInput
              label="New Password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => {
                setFormData({ ...formData, password: e.target.value });
                if (errors.password) setErrors({ ...errors, password: "" });
              }}
              error={errors.password}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-11.5 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <AuthInput
            label="Confirm New Password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={(e) => {
              setFormData({ ...formData, confirmPassword: e.target.value });
              if (errors.confirmPassword)
                setErrors({ ...errors, confirmPassword: "" });
            }}
            error={errors.confirmPassword}
          />

          {(errors.general || resetPasswordMutation.isError) && (
            <div className="flex items-center gap-2 p-4 bg-red-50 rounded-2xl text-red-500 text-sm font-medium animate-in slide-in-from-top-2">
              <AlertCircle size={16} />
              <p>{errors.general || resetPasswordMutation.error?.message}</p>
            </div>
          )}

          <div className="pt-2">
            <Button
              type="submit"
              className="w-full py-4 text-lg"
              isLoading={resetPasswordMutation.isPending}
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
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
          <Loader2 className="animate-spin text-[#1A237E] mb-4" size={40} />
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">
            Loading Reset Form...
          </p>
        </div>
      }
    >
      <ResetPasswordFormContent />
    </Suspense>
  );
}
