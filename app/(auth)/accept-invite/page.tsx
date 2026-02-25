"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { authApi } from "@/app/lib/api/auth";
import { useAuthStore } from "@/app/stores/auth-store";
import {
  LockIcon,
  CheckCircleIcon,
  WarningCircleIcon,
  EyeIcon,
  EyeSlashIcon,
} from "@phosphor-icons/react";
import Button from "@/components/ui/button";

interface ApiError {
  message?: string;
}

// 1. Move your logic into a sub-component
function InviteForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((state) => state.setAuth);

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");

  const mutation = useMutation({
    mutationFn: (newPassword: string) =>
      authApi.acceptInvite({ token: token || "", password: newPassword }),
    onSuccess: (response) => {
      setAuth({
        accessToken: response.data.access_token,
        refreshToken: response.data.refresh_token,
        user: response.data.user,
      });
      router.push("/workers");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (!token) {
      setValidationError(
        "Missing invitation token. Please check your email link."
      );
      return;
    }

    if (password.length < 8) {
      setValidationError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setValidationError("Passwords do not match.");
      return;
    }

    mutation.mutate(password);
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-4xl border border-gray-200 max-w-md w-full text-center">
          <WarningCircleIcon
            weight="duotone"
            className="mx-auto text-red-500 mb-4"
            size={48}
          />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Invalid Link
          </h1>
          <p className="text-gray-500">
            This invitation link appears to be broken or missing a token.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-10 rounded-4xl border border-gray-200 max-w-md w-full animate-in fade-in zoom-in duration-500">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-blue-50 text-[#1A237E] rounded-3xl flex items-center justify-center mx-auto mb-6">
            <CheckCircleIcon size={32} weight="duotone" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Setup Your Account
          </h1>
          <p className="text-sm text-gray-500">
            You&apos;ve been invited to join the care team. Please set a secure
            password to continue.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
              New Password
            </label>
            <div className="relative">
              <LockIcon
                weight="duotone"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type={showPassword ? "text" : "password"}
                className="w-full pl-12 pr-12 py-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-[#1A237E]/20 focus:border-[#1A237E] transition-all"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? (
                  <EyeSlashIcon size={18} weight="duotone" />
                ) : (
                  <EyeIcon size={18} weight="duotone" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
              Confirm Password
            </label>
            <div className="relative">
              <LockIcon
                weight="duotone"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type={showPassword ? "text" : "password"}
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-[#1A237E]/20 focus:border-[#1A237E] transition-all"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {(validationError || mutation.isError) && (
            <div className="flex items-center gap-2 p-4 bg-red-50 rounded-2xl text-red-500 text-sm font-medium animate-in slide-in-from-top-2">
              <WarningCircleIcon size={16} weight="duotone" />
              <p>
                {validationError ||
                  (mutation.error as ApiError)?.message ||
                  "Failed to accept invitation"}
              </p>
            </div>
          )}

          <Button
            type="submit"
            className="w-full py-4 text-lg"
            isLoading={mutation.isPending}
            disabled={!password || !confirmPassword}
          >
            Create Account
          </Button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-8">
          By creating an account, you agree to our <br />
          <span className="underline cursor-pointer">
            Terms of Service
          </span> and{" "}
          <span className="underline cursor-pointer">Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
}

// 2. The Exported Page wraps the form in Suspense
export default function AcceptInvitePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1A237E]" />
        </div>
      }
    >
      <InviteForm />
    </Suspense>
  );
}
