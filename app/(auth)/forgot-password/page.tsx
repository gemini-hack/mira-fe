"use client";

import { useState, FormEvent } from "react";
import AuthInput from "@/components/auth/auth-input";
import Button from "@/components/ui/button";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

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

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setIsSubmitted(true);
    }, 2000);
  };

  if (isSubmitted) {
    return (
      /* Added pt-20 to push success state down as well */
      <div className="flex flex-col items-center justify-start min-h-screen pt-32 w-full animate-in fade-in duration-500 text-center px-4">
        <h2 className="text-2xl font-bold text-text-primary mb-4">
          Check your email
        </h2>
        <p className="text-text-secondary mb-6 max-w-xs">
          We&apos;ve sent password reset instructions to{" "}
          <strong className="text-text-primary">{email}</strong>.
        </p>
        <div className="w-full max-w-sm">
          <Button onClick={() => setIsSubmitted(false)} variant="secondary">
            Try a different email
          </Button>
        </div>
      </div>
    );
  }

  return (
    /* Changed justify-center to justify-start and added pt-32 */
    <div className="flex flex-col items-center justify-start min-h-screen pt-32 w-full animate-in fade-in duration-500 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-lg font-medium text-text-primary leading-relaxed">
            Input your email address to{" "}
            <span className="font-bold">reset your password.</span>
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <AuthInput
            label="Work Email"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError("");
            }}
            error={error}
          />

          <div className="pt-2">
            <Button type="submit" isLoading={isLoading}>
              Reset Password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
