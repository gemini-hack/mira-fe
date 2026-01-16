"use client";

import { useState, FormEvent } from "react";
//import { useRouter } from "next/navigation";
import Link from "next/link";

import AuthInput from "./auth-input";
import Button from "../ui/button";

export default function SignupForm() {
  //const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    organizationName: "",
    workEmail: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  /* -------------------- Validation -------------------- */
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.organizationName.trim()) {
      newErrors.organizationName = "Organization name is required";
    }

    if (!formData.workEmail.trim()) {
      newErrors.workEmail = "Work email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.workEmail)) {
      newErrors.workEmail = "Please enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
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
      // router.push("/dashboard");
    }, 2000);
  };

  /* -------------------- Render -------------------- */
  return (
    <div className="w-full max-w-sm mx-auto animate-in fade-in duration-500">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary mb-1 text-center">
          Create your Mira account
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Organization Name */}
        <AuthInput
          label="Organization Name"
          placeholder="Acme"
          value={formData.organizationName}
          onChange={handleChange("organizationName")}
          error={errors.organizationName}
        />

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

        {/* Confirm Password */}
        <AuthInput
          label="Confirm Password"
          type="password"
          placeholder="••••••••"
          value={formData.confirmPassword}
          onChange={handleChange("confirmPassword")}
          error={errors.confirmPassword}
        />

        {/* Submit Button */}
        <div className="pt-3">
          <Button type="submit" isLoading={isLoading}>
            Sign Up
          </Button>
        </div>
      </form>

      {/* Footer Text */}
      <div className="mt-5 text-center">
        <p className="text-sm text-text-secondary">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium hover:underline"
            style={{ color: "#1422C3" }}
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
