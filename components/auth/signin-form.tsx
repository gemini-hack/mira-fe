"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";

import AuthInput from "./auth-input";
import Button from "../ui/button";

export default function SignInForm() {
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    workEmail: "",
    password: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  /* -------------------- Validation -------------------- */
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.workEmail.trim()) {
      newErrors.workEmail = "Work email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.workEmail)) {
      newErrors.workEmail = "Please enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* -------------------- Handlers -------------------- */
  const handleChange =
    (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData((prev) => ({ ...prev, [field]: e.target.value }));

      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: "" }));
      }
    };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);

    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
    }, 2000);
  };

  /* -------------------- Render -------------------- */
  return (
    <div className="w-full max-w-sm mx-auto animate-in fade-in duration-500">
      <div className="mb-6 text-center">
        <p className="text-sm text-text-secondary mb-2">Welcome!</p>
        <h1 className="text-2xl font-bold text-text-primary">
          Sign In to your account
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Work Email */}
        <AuthInput
          label="Work Email"
          type="email"
          placeholder="Email"
          value={formData.workEmail}
          onChange={handleChange("workEmail")}
          error={errors.workEmail}
        />

        {/* Password */}
        <AuthInput
          label="Password"
          type="password"
          placeholder="••••••••"
          value={formData.password}
          onChange={handleChange("password")}
          error={errors.password}
        />

        {/* Submit Button */}
        <div className="pt-3">
          <Button type="submit" isLoading={isLoading}>
            Sign In
          </Button>
        </div>
      </form>

      {/* Footer Links - FIXED TO MATCH IMAGE */}
      <div className="mt-6 flex items-center justify-between text-xs sm:text-sm">
        <p className="text-text-secondary whitespace-nowrap">
          Don&apos;t have account yet?{" "}
          <Link
            href="/signup"
            className="font-medium hover:underline"
            style={{ color: "#1422C3" }}
          >
            Sign-Up
          </Link>
        </p>

        <Link
          href="/forgot-password"
          className="font-medium hover:underline whitespace-nowrap"
          style={{ color: "#1422C3" }}
        >
          Forgot Password?
        </Link>
      </div>
    </div>
  );
}
