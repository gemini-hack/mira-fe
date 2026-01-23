"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import AuthInput from "./auth-input";
import Button from "../ui/button";
import { authApi, SignupRequest } from "@/app/lib/api/auth";
import { ApiError } from "@/app/lib/api-client";

export default function SignupForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<SignupRequest>({
    organization_name: "",
    organization_type: "",
    owner_email: "",
    owner_first_name: "",
    owner_last_name: "",
    owner_password: "",
    phone: "",
  });

  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);

  /* -------------------- Validation -------------------- */
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.organization_name.trim())
      newErrors.organization_name = "Organization name is required";

    if (!formData.organization_type.trim())
      newErrors.organization_type = "Organization type is required";

    if (!formData.owner_first_name.trim())
      newErrors.owner_first_name = "First name is required";

    if (!formData.owner_last_name.trim())
      newErrors.owner_last_name = "Last name is required";

    if (!formData.owner_email.trim()) {
      newErrors.owner_email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.owner_email)) {
      newErrors.owner_email = "Please enter a valid email";
    }

    if (!formData.owner_password) {
      newErrors.owner_password = "Password is required";
    } else if (formData.owner_password.length < 8) {
      newErrors.owner_password = "Password must be at least 8 characters";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.owner_password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^\+?\d{10,15}$/.test(formData.phone)) {
      newErrors.phone = "Please enter a valid phone number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* -------------------- Handlers -------------------- */
  const handleChange =
    (field: keyof SignupRequest) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;

      setFormData((prev: SignupRequest) => ({
        ...prev,
        [field]: value,
      }));

      setErrors((prev: Record<string, string>) => ({
        ...prev,
        [field as string]: "",
      }));
    };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError(null);

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      await authApi.signup(formData);
      setIsLoading(false);
      router.push("/login");
    } catch (err) {
      setIsLoading(false);

      if (err instanceof ApiError) {
        setApiError(err.data?.message || err.message);
      } else if (err instanceof Error) {
        setApiError(err.message);
      } else {
        setApiError("Something went wrong");
      }
    }
  };

  /* -------------------- Render -------------------- */
  return (
    <div className="w-full max-w-md mx-auto animate-in fade-in duration-500">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-text-primary mb-1">
          Create your Mira account
        </h1>
        <p className="text-sm text-text-secondary">
          Fill in the details below to sign up
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInput
          label="Organization Name"
          placeholder="Acme Corp"
          value={formData.organization_name}
          onChange={handleChange("organization_name")}
          error={errors.organization_name}
        />

        <AuthInput
          label="Organization Type"
          placeholder="e.g., Hospital, NGO"
          value={formData.organization_type}
          onChange={handleChange("organization_type")}
          error={errors.organization_type}
        />

        <AuthInput
          label="First Name"
          placeholder="John"
          value={formData.owner_first_name}
          onChange={handleChange("owner_first_name")}
          error={errors.owner_first_name}
        />

        <AuthInput
          label="Last Name"
          placeholder="Doe"
          value={formData.owner_last_name}
          onChange={handleChange("owner_last_name")}
          error={errors.owner_last_name}
        />

        <AuthInput
          label="Work Email"
          type="email"
          placeholder="email@example.com"
          value={formData.owner_email}
          onChange={handleChange("owner_email")}
          error={errors.owner_email}
        />

        <AuthInput
          label="Password"
          type="password"
          placeholder="••••••••"
          value={formData.owner_password}
          onChange={handleChange("owner_password")}
          error={errors.owner_password}
        />

        <AuthInput
          label="Confirm Password"
          type="password"
          placeholder="••••••••"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
        />

        <AuthInput
          label="Phone Number"
          type="tel"
          placeholder="+2348012345678"
          value={formData.phone}
          onChange={handleChange("phone")}
          error={errors.phone}
        />

        {apiError && (
          <p className="text-red-500 text-sm mt-1 text-center">{apiError}</p>
        )}

        <div className="pt-3">
          <Button type="submit" isLoading={isLoading}>
            Sign Up
          </Button>
        </div>
      </form>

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
