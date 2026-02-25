"use client";

import React, { useState, FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Envelope, WarningCircle, ArrowLeft } from "@phosphor-icons/react";
import Link from "next/link";
import AuthInput from "@/components/auth/auth-input";
import Button from "@/components/ui/button";
import AuthLayout from "@/components/auth/auth-layout";
import { authApi, ForgotPasswordRequest } from "@/app/lib/api/auth";
import { ApiError } from "@/app/lib/api-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const forgotPasswordMutation = useMutation<
    { status: "success"; status_code: number; message: string },
    ApiError,
    ForgotPasswordRequest
  >({
    mutationFn: authApi.forgotPassword,
    onSuccess: () => {
      setIsSubmitted(true);
    },
    onError: (error) => {
      setError(
        error.message || "Failed to send reset email. Please try again."
      );
    },
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Work email is required");
      return;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    forgotPasswordMutation.mutate({ email });
  };

  return (
    <AuthLayout>
      <div className="w-full relative">
        <div className="mb-10 text-center md:text-left">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-neutral-900 transition-colors mb-8"
          >
            <ArrowLeft size={16} weight="duotone" /> Back to Login
          </Link>

          <h1 className="text-3xl font-bold text-neutral-900 mb-2 tracking-tight">
            Reset Password
          </h1>
          <p className="text-neutral-500 text-sm">
            Enter your work email and we&apos;ll send you a link to get back
            into your account.
          </p>
        </div>

        {isSubmitted ? (
          <div className="text-center md:text-left animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="w-16 h-16 bg-green-50 text-green-500 rounded-2xl flex items-center justify-center mx-auto md:mx-0 mb-6 border border-green-200 italic">
              <Envelope size={32} weight="duotone" />
            </div>
            <h2 className="text-xl font-bold text-neutral-900 mb-2">
              Check your email
            </h2>
            <p className="text-neutral-500 text-sm mb-8 leading-relaxed">
              We&apos;ve sent password reset instructions to{" "}
              <span className="font-semibold text-neutral-900 underline decoration-bio-blue underline-offset-4">
                {email}
              </span>
              .
            </p>
            <div className="flex flex-col gap-4">
              <Button
                className="w-full"
                size="lg"
                onClick={() => (window.location.href = "mailto:" + email)}
              >
                Open Mail App
              </Button>
              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setEmail("");
                }}
                className="text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-neutral-900 transition-colors"
              >
                Use a different email
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <AuthInput
              label="Work Email"
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              icon={<Envelope size={18} weight="duotone" />}
              error={error}
            />

            {forgotPasswordMutation.isError && !error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 rounded-2xl text-red-600 text-xs font-bold uppercase tracking-tight border border-red-100 italic">
                <WarningCircle size={16} weight="duotone" />
                <p>{forgotPasswordMutation.error.message}</p>
              </div>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                className="w-full"
                size="lg"
                isLoading={forgotPasswordMutation.isPending}
              >
                Send Reset Link
              </Button>
            </div>
          </form>
        )}
      </div>
    </AuthLayout>
  );
}
