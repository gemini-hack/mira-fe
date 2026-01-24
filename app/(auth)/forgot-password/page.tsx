"use client";

import React, { useState, FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Mail, KeyRound, AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import AuthInput from "@/components/auth/auth-input";
import Button from "@/components/ui/button";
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
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-10 rounded-4xl shadow-2xl max-w-md w-full animate-in fade-in zoom-in duration-500 relative">
        {/* Back to Login Link */}
        <Link
          href="/login"
          className="absolute top-6 left-6 text-gray-400 hover:text-[#1A237E] transition-colors flex items-center gap-1 text-sm font-medium"
        >
          <ArrowLeft size={16} /> Back
        </Link>

        {isSubmitted ? (
          /* Success State View */
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-green-50 text-green-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Mail size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Check your email
            </h2>
            <p className="text-gray-500 mb-8 leading-relaxed">
              We&apos;ve sent password reset instructions to{" "}
              <span className="font-semibold text-gray-900">{email}</span>.
            </p>
            <div className="space-y-4">
              <Button
                variant="primary"
                className="w-full py-4"
                onClick={() => (window.location.href = "mailto:" + email)}
              >
                Open Mail App
              </Button>
              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setEmail("");
                }}
                className="text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors"
              >
                Use a different email
              </button>
            </div>
          </div>
        ) : (
          /* Form State View */
          <>
            <div className="text-center mb-10">
              <div className="w-16 h-16 bg-blue-50 text-[#1A237E] rounded-3xl flex items-center justify-center mx-auto mb-6">
                <KeyRound size={32} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Reset Password
              </h1>
              <p className="text-sm text-gray-500">
                Enter your work email and we&apos;ll send you a link to get back
                into your account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative">
                <AuthInput
                  label="Work Email"
                  type="email"
                  placeholder="name@uuth.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  error={error}
                />
              </div>

              {forgotPasswordMutation.isError && !error && (
                <div className="flex items-center gap-2 p-4 bg-red-50 rounded-2xl text-red-500 text-sm font-medium animate-in slide-in-from-top-2">
                  <AlertCircle size={16} />
                  <p>{forgotPasswordMutation.error.message}</p>
                </div>
              )}

              <div className="pt-2">
                <Button
                  type="submit"
                  className="w-full py-4 text-lg"
                  isLoading={forgotPasswordMutation.isPending}
                >
                  Send Reset Link
                </Button>
              </div>
            </form>

            <p className="text-center text-xs text-gray-400 mt-8 font-medium">
              Remember your password?{" "}
              <Link
                href="/login"
                className="text-[#1A237E] font-bold hover:underline"
              >
                Log in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
