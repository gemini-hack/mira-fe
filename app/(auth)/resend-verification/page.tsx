"use client";

import React, { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  EnvelopeIcon,
  WarningCircleIcon,
  ArrowLeftIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import AuthInput from "@/components/auth/auth-input";
import Button from "@/components/ui/button";
import AuthLayout from "@/components/auth/auth-layout";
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
    <AuthLayout>
      <div className="w-full relative">
        <div className="mb-10 text-center md:text-left">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-neutral-900 transition-colors mb-8"
          >
            <ArrowLeftIcon size={16} weight="duotone" /> Back to Login
          </Link>

          <h1 className="text-3xl font-bold text-neutral-900 mb-2 tracking-tight">
            Resend Verification
          </h1>
          <p className="text-neutral-500 text-sm">
            Didn&apos;t receive the link? Enter your email and we&apos;ll send
            you a fresh one.
          </p>
        </div>

        {isSubmitted ? (
          <div className="text-center md:text-left animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="w-16 h-16 bg-green-50 text-green-500 rounded-2xl flex items-center justify-center mx-auto md:mx-0 mb-6 border border-green-100 italic">
              <EnvelopeIcon size={32} weight="duotone" />
            </div>
            <h2 className="text-xl font-bold text-neutral-900 mb-2">
              Link Sent
            </h2>
            <p className="text-neutral-500 text-sm mb-8 leading-relaxed">
              We&apos;ve sent a new verification link to <br />
              <span className="font-semibold text-neutral-900 underline decoration-bio-blue underline-offset-4">
                {email}
              </span>
              .
            </p>
            <div className="flex flex-col gap-4">
              <Button
                className="w-full"
                size="lg"
                onClick={() => router.push("/login")}
              >
                Return to Login
              </Button>
              <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                Redirecting you in a few seconds...
              </p>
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
                if (error) setError(null);
              }}
              icon={<EnvelopeIcon size={18} weight="duotone" />}
              error={error || undefined}
            />

            {error && !email && (
              <div className="flex items-center gap-2 p-3 bg-red-50 rounded-2xl text-red-600 text-xs font-bold uppercase tracking-tight border border-red-100 italic">
                <WarningCircleIcon size={16} weight="duotone" />
                <p>{error}</p>
              </div>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                className="w-full"
                size="lg"
                isLoading={isLoading}
              >
                Resend Link
              </Button>
            </div>
          </form>
        )}
      </div>
    </AuthLayout>
  );
}
