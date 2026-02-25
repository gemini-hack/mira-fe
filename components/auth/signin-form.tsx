"use client";

import { useState, FormEvent, ChangeEvent, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  EnvelopeSimpleIcon as MailIcon,
  LockIcon,
  EyeIcon,
  EyeSlashIcon as EyeOffIcon,
  WarningCircleIcon as AlertCircleIcon,
  CheckCircleIcon as CheckCircle2Icon,
} from "@phosphor-icons/react";
import Link from "next/link";
import AuthInput from "./auth-input";
import Button from "../ui/button";
import { useLogin } from "@/app/hooks/use-auth";

function SignInFormContent() {
  const loginMutation = useLogin();
  const searchParams = useSearchParams();

  const isResetSuccess = searchParams.get("reset") === "success";

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  /**
   * UPDATED: Cleans error messages to remove status codes and colons.
   * Handles: "401: Invalid email" -> "Invalid email"
   * Handles: "[401] Invalid email" -> "Invalid email"
   */
  const getCleanErrorMessage = () => {
    if (!loginMutation.error) return "Invalid email or password";

    const msg = (loginMutation.error as Error).message;

    // 1. Remove bracketed codes: [401] message
    // 2. Remove leading digits followed by colon: 401: message
    // 3. Trim any leading/trailing whitespace
    return msg
      .replace(/^\[.*?\]\s*/, "") // Removes [401]
      .replace(/^\d+:\s*/, "") // Removes 401:
      .trim();
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.email) newErrors.email = "Email is required";
    if (!formData.password) newErrors.password = "Password is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange =
    (field: "email" | "password") => (e: ChangeEvent<HTMLInputElement>) => {
      setFormData((prev) => ({
        ...prev,
        [field]: e.target.value,
      }));
      if (errors[field]) setErrors({ ...errors, [field]: "" });
    };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    loginMutation.mutate({
      email: formData.email,
      password: formData.password,
    });
  };

  return (
    <div className="w-full h-full flex flex-col overflow-y-auto px-1">
      <div className="shrink-0 text-center md:text-left mb-10">
        <h1 className="text-3xl font-medium text-neutral-900 mb-2 tracking-tight">
          Login to your account!
        </h1>
        <p className="text-neutral-500 text-sm">
          Enter your registered email address and password to login!
        </p>
      </div>

      {isResetSuccess && (
        <div className="shrink-0 mb-6 flex items-center gap-3 p-4 bg-green-50 rounded-2xl text-green-700 text-sm font-medium border border-green-100 italic">
          <CheckCircle2Icon size={18} weight="duotone" />
          <p>Password updated successfully! You can now log in.</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="shrink-0 space-y-6">
        <AuthInput
          label="Email"
          placeholder="eg. name@company.com"
          value={formData.email}
          onChange={handleChange("email")}
          icon={<MailIcon size={18} weight="duotone" />}
          error={errors.email}
        />

        <div className="relative">
          <AuthInput
            label="Password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••••••"
            value={formData.password}
            onChange={handleChange("password")}
            icon={<LockIcon size={18} weight="duotone" />}
            error={errors.password}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-9 text-neutral-400 hover:text-neutral-900 transition-colors"
          >
            {showPassword ? (
              <EyeOffIcon size={18} weight="duotone" />
            ) : (
              <EyeIcon size={18} weight="duotone" />
            )}
          </button>
        </div>

        <div className="flex items-center justify-between text-xs px-1">
          <label className="flex items-center gap-2 text-neutral-500 font-medium cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 rounded border-neutral-300 text-neutral-900 focus:ring-0"
            />
            Remember me
          </label>
          <Link
            href="/forgot-password"
            className="font-medium text-neutral-900 hover:text-neutral-600 transition-colors"
          >
            Forgot Password?
          </Link>
        </div>

        {loginMutation.isError && (
          <div className="flex items-center gap-2 p-3 bg-red-50 rounded-2xl text-red-600 text-xs font-medium uppercase tracking-tight border border-red-100">
            <AlertCircleIcon size={16} weight="duotone" />
            <p>{getCleanErrorMessage()}</p>
          </div>
        )}

        <div className="pt-2">
          <Button
            type="submit"
            className="w-full rounded-lg py-4 text-sm font-medium"
            isLoading={loginMutation.isPending}
          >
            Login
          </Button>
        </div>
      </form>

      <p className="shrink-0 text-center text-sm text-neutral-500 mt-8 mb-4">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="text-neutral-900 font-medium hover:underline"
        >
          Sign Up
        </Link>
      </p>
    </div>
  );
}

export default function SignInForm() {
  return (
    <Suspense fallback={null}>
      <SignInFormContent />
    </Suspense>
  );
}
