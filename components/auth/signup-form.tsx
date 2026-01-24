"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserPlus, AlertCircle, Eye, EyeOff } from "lucide-react";

import AuthInput from "@/components/auth/auth-input";
import Button from "@/components/ui/button";
import { authApi, SignupRequest } from "@/app/lib/api/auth";
import { ApiError } from "@/app/lib/api-client";

export default function SignupForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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

    if (formData.owner_password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* -------------------- Handlers -------------------- */
  const handleChange =
    (field: keyof SignupRequest) => (e: ChangeEvent<HTMLInputElement>) => {
      setFormData((prev) => ({ ...prev, [field]: e.target.value }));
      if (errors[field as string])
        setErrors((prev) => ({ ...prev, [field as string]: "" }));
    };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError(null);
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await authApi.signup(formData);
      router.push("/login?signup=success");
    } catch (err) {
      if (err instanceof ApiError) {
        setApiError(err.data?.message || err.message);
      } else {
        setApiError("Something went wrong during registration");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="bg-white p-10 rounded-4xl shadow-2xl max-w-xl w-full animate-in fade-in zoom-in duration-500 relative">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-blue-50 text-[#1A237E] rounded-3xl flex items-center justify-center mx-auto mb-6">
            <UserPlus size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Create your Mira account
          </h1>
          <p className="text-sm text-gray-500">
            Join our platform to streamline your care coordination.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AuthInput
              label="Organization Name"
              placeholder="Acme Health"
              value={formData.organization_name}
              onChange={handleChange("organization_name")}
              error={errors.organization_name}
            />
            <AuthInput
              label="Organization Type"
              placeholder="Hospital / NGO"
              value={formData.organization_type}
              onChange={handleChange("organization_type")}
              error={errors.organization_type}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
          </div>

          <AuthInput
            label="Work Email"
            type="email"
            placeholder="name@organization.com"
            value={formData.owner_email}
            onChange={handleChange("owner_email")}
            error={errors.owner_email}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="relative">
              <AuthInput
                label="Password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={formData.owner_password}
                onChange={handleChange("owner_password")}
                error={errors.owner_password}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-11.5 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <AuthInput
              label="Confirm Password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
            />
          </div>

          <AuthInput
            label="Phone Number"
            type="tel"
            placeholder="+234..."
            value={formData.phone}
            onChange={handleChange("phone")}
            error={errors.phone}
          />

          {apiError && (
            <div className="flex items-center gap-2 p-4 bg-red-50 rounded-2xl text-red-500 text-sm font-medium animate-in slide-in-from-top-2">
              <AlertCircle size={16} />
              <p>{apiError}</p>
            </div>
          )}

          <div className="pt-2">
            <Button
              type="submit"
              className="w-full py-4 text-lg"
              isLoading={isLoading}
            >
              Create Account
            </Button>
          </div>
        </form>

        <p className="text-center text-sm text-gray-400 mt-10 font-medium">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-[#1A237E] font-bold hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
