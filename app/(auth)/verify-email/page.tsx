"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ShieldCheckIcon,
  ShieldWarningIcon as ShieldAlert,
  CircleNotchIcon as Loader2,
} from "@phosphor-icons/react";
import AuthLayout from "@/components/auth/auth-layout";
import Button from "@/components/ui/button";
import { authApi } from "@/app/lib/api/auth";

type Status = "idle" | "loading" | "success" | "failed";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token");

  const [status, setStatus] = useState<Status>(!token ? "failed" : "idle");
  const [message, setMessage] = useState<string>(
    !token ? "Invalid or missing verification link." : ""
  );

  useEffect(() => {
    if (!token) return;

    const verifyEmail = async () => {
      setStatus("loading");

      try {
        const res = await authApi.verifyEmail(token);
        setStatus("success");
        setMessage(res.message || "Email verified successfully!");
        setTimeout(() => router.push("/login"), 3000);
      } catch {
        setStatus("failed");
        setMessage(
          "Verification failed. Your link might be expired or invalid."
        );
      }
    };

    verifyEmail();
  }, [token, router]);

  return (
    <div className="w-full text-center md:text-left">
      <h1 className="text-3xl font-bold text-neutral-900 mb-2 tracking-tight">
        Verify Email
      </h1>
      <p className="text-neutral-500 text-sm mb-12">
        Confirming your identity to keep your data secure.
      </p>

      <div className="flex flex-col items-center md:items-start">
        {status === "loading" && (
          <div className="flex flex-col items-center md:items-start gap-4 animate-pulse">
            <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mb-2">
              <Loader2 size={32} weight="bold" className="animate-spin" />
            </div>
            <p className="text-neutral-900 font-bold uppercase tracking-widest text-xs">
              Verifying your email...
            </p>
          </div>
        )}

        {status === "success" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="w-16 h-16 bg-green-50 text-green-500 rounded-2xl flex items-center justify-center mb-6 border border-green-100">
              <ShieldCheckIcon size={32} weight="duotone" />
            </div>
            <h2 className="text-xl font-bold text-neutral-900 mb-2">
              Success!
            </h2>
            <p className="text-neutral-500 text-sm mb-8">{message}</p>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest">
              Redirecting to login...
            </p>
          </div>
        )}

        {status === "failed" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 w-full">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-6 border border-red-100">
              <ShieldAlert size={32} weight="duotone" />
            </div>
            <h2 className="text-xl font-bold text-neutral-900 mb-2">
              Verification Failed
            </h2>
            <p className="text-neutral-500 text-sm mb-10">{message}</p>

            <div className="flex flex-col gap-4 w-full">
              <Button
                onClick={() => router.push("/resend-verification")}
                size="lg"
              >
                Resend Link
              </Button>
              <button
                onClick={() => router.push("/login")}
                className="text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-neutral-900 transition-colors"
              >
                Back to Login
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthLayout>
      <Suspense
        fallback={
          <div className="flex flex-col items-center md:items-start gap-4">
            <div className="w-16 h-16 bg-neutral-100 rounded-2xl animate-pulse" />
            <p className="text-neutral-400 text-xs font-bold uppercase tracking-widest">
              Loading...
            </p>
          </div>
        }
      >
        <VerifyEmailContent />
      </Suspense>
    </AuthLayout>
  );
}
