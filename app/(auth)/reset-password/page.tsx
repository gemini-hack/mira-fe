"use client";

import React, { useState, FormEvent, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import {
  WarningCircleIcon,
  ArrowLeftIcon,
  EyeIcon,
  EyeSlashIcon,
  LockIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import AuthInput from "@/components/auth/auth-input";
import Button from "@/components/ui/button";
import AuthLayout from "@/components/auth/auth-layout";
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
      <div className="w-full text-center md:text-left animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto md:mx-0 mb-6 border border-red-100 italic">
          <WarningCircleIcon size={32} weight="duotone" />
        </div>
        <h1 className="text-3xl font-bold text-neutral-900 mb-2 tracking-tight">
          Invalid Link
        </h1>
        <p className="text-neutral-500 text-sm mb-12">
          This password reset link is invalid or has expired. Please request a
          new one.
        </p>
        <Button
          onClick={() => router.push("/forgot-password")}
          className="w-full"
          size="lg"
        >
          Request New Link
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full relative">
      <div className="mb-10 text-center md:text-left">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-neutral-900 transition-colors mb-8"
        >
          <ArrowLeftIcon size={16} /> Cancel
        </Link>

        <h1 className="text-3xl font-bold text-neutral-900 mb-2 tracking-tight">
          New Password
        </h1>
        <p className="text-neutral-500 text-sm">
          Please enter and confirm your new secure password below.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="relative">
          <AuthInput
            label="New Password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••••••"
            value={formData.password}
            onChange={(e) => {
              setFormData({ ...formData, password: e.target.value });
              if (errors.password) setErrors({ ...errors, password: "" });
            }}
            icon={<LockIcon size={18} weight="duotone" />}
            error={errors.password}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-9 text-neutral-400 hover:text-neutral-900 transition-colors"
          >
            {showPassword ? (
              <EyeSlashIcon size={18} weight="duotone" />
            ) : (
              <EyeIcon size={18} weight="duotone" />
            )}
          </button>
        </div>

        <AuthInput
          label="Confirm Password"
          type={showPassword ? "text" : "password"}
          placeholder="••••••••••••"
          value={formData.confirmPassword}
          onChange={(e) => {
            setFormData({ ...formData, confirmPassword: e.target.value });
            if (errors.confirmPassword)
              setErrors({ ...errors, confirmPassword: "" });
          }}
          icon={<LockIcon size={18} weight="duotone" />}
          error={errors.confirmPassword}
        />

        {(errors.general || resetPasswordMutation.isError) && (
          <div className="flex items-center gap-2 p-3 bg-red-50 rounded-2xl text-red-600 text-[10px] font-bold uppercase tracking-tight border border-red-100 italic">
            <WarningCircleIcon size={16} weight="duotone" />
            <p>{errors.general || resetPasswordMutation.error?.message}</p>
          </div>
        )}

        <div className="pt-2">
          <Button
            type="submit"
            className="w-full"
            size="lg"
            isLoading={resetPasswordMutation.isPending}
          >
            Update Password
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function ResetPasswordForm() {
  return (
    <AuthLayout>
      <Suspense
        fallback={
          <div className="flex flex-col items-center md:items-start gap-4 animate-pulse">
            <div className="w-16 h-16 bg-neutral-100 rounded-2xl" />
            <p className="text-neutral-400 text-[10px] font-bold uppercase tracking-widest">
              Loading Reset Form...
            </p>
          </div>
        }
      >
        <ResetPasswordFormContent />
      </Suspense>
    </AuthLayout>
  );
}
