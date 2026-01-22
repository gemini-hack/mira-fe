"use client";

import { useEffect, useState, Suspense } from "react"; // Added Suspense
import { useSearchParams, useRouter } from "next/navigation";
import { authApi } from "@/app/lib/api/auth";
import Button from "@/components/ui/button";

type Status = "idle" | "loading" | "success" | "failed";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token");

  const [status, setStatus] = useState<Status>(!token ? "failed" : "idle");
  const [message, setMessage] = useState<string>(
    !token ? "Invalid verification link." : ""
  );

  useEffect(() => {
    if (!token) return;

    const verifyEmail = async () => {
      setStatus("loading");

      try {
        const res = await authApi.verifyEmail(token);
        setStatus("success");
        setMessage(res.message || "Email verified successfully!");
        setTimeout(() => router.push("/login"), 2000);
      } catch {
        setStatus("failed");
        setMessage(
          "Failed to verify your email. Please request a new verification link."
        );
      }
    };

    verifyEmail();
  }, [token, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full text-center p-6 bg-white shadow rounded-lg animate-in fade-in duration-500">
        {status === "loading" && (
          <p className="text-blue-600">Verifying your email...</p>
        )}
        {status === "success" && <p className="text-green-600">{message}</p>}
        {status === "failed" && (
          <>
            <p className="text-red-600 mb-4">{message}</p>
            <Button onClick={() => router.push("/resend-verification")}>
              Resend Verification Email
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <p className="text-gray-500">Loading...</p>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
