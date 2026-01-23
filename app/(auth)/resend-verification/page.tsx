"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import AuthInput from "@/components/auth/auth-input";
import Button from "@/components/ui/button";
import { authApi } from "@/app/lib/api/auth";

export default function ResendVerificationPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!email.trim()) {
      setError("Email is required.");
      return;
    }

    setIsLoading(true);
    try {
      const res: { message: string } = await authApi.resendVerification({
        email,
      });
      setSuccessMessage(res.message || "Verification email sent successfully!");
      setTimeout(() => router.push("/login"), 2000);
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
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full text-center p-6 bg-white shadow rounded-lg animate-in fade-in duration-500">
        <h1 className="text-2xl font-bold mb-2">Resend Verification Email</h1>
        <p className="text-sm text-gray-500 mb-4">
          Enter your email to receive a new verification link.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <AuthInput
            label="Email"
            type="email"
            placeholder="email@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error || undefined}
          />

          {successMessage && (
            <p className="text-green-600 text-sm">{successMessage}</p>
          )}

          <div className="pt-3">
            <Button type="submit" isLoading={isLoading}>
              Resend Email
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
