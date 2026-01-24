"use client";

import React, { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import AuthInput from "@/components/auth/auth-input";
import Button from "@/components/ui/button";
import { authApi } from "@/app/lib/api/auth";

export default function ResendVerificationPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError("Email is required.");
      return;
    }

    setIsLoading(true);
    try {
      await authApi.resendVerification({ email });
      setIsSubmitted(true);
      // Optional: Auto-redirect after a delay
      setTimeout(() => router.push("/login"), 5000);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to resend verification email."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-10 rounded-4xl shadow-2xl max-w-md w-full animate-in fade-in zoom-in duration-500 relative">
        {/* Back Link */}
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
              <CheckCircle2 size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Check your inbox
            </h2>
            <p className="text-gray-500 mb-8 leading-relaxed">
              We&apos;ve sent a new verification link to <br />
              <span className="font-semibold text-gray-900">{email}</span>.
            </p>
            <div className="space-y-4">
              <Button
                variant="primary"
                className="w-full py-4"
                onClick={() => router.push("/login")}
              >
                Return to Login
              </Button>
              <p className="text-xs text-gray-400">
                Redirecting you in a few seconds...
              </p>
            </div>
          </div>
        ) : (
          /* Form State View */
          <>
            <div className="text-center mb-10">
              <div className="w-16 h-16 bg-blue-50 text-[#1A237E] rounded-3xl flex items-center justify-center mx-auto mb-6">
                <RefreshCw size={32} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Verify Email
              </h1>
              <p className="text-sm text-gray-500">
                Didn&apos;t receive the link? Enter your email and we&apos;ll
                send you a fresh one.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <AuthInput
                label="Work Email"
                type="email"
                placeholder="name@uuth.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                error={error || undefined}
              />

              {error && !email && (
                <div className="flex items-center gap-2 p-4 bg-red-50 rounded-2xl text-red-500 text-sm font-medium animate-in slide-in-from-top-2">
                  <AlertCircle size={16} />
                  <p>{error}</p>
                </div>
              )}

              <div className="pt-2">
                <Button
                  type="submit"
                  className="w-full py-4 text-lg"
                  isLoading={isLoading}
                >
                  Resend Link
                </Button>
              </div>
            </form>

            <p className="text-center text-xs text-gray-400 mt-8 font-medium">
              Need help? Contact our{" "}
              <span className="text-[#1A237E] font-bold cursor-pointer hover:underline">
                Support Team
              </span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
