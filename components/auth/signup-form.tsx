"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Mail,
  Lock,
  Phone,
  Building2,
  Eye,
  EyeOff,
  AlertCircle,
  Briefcase,
} from "lucide-react";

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

    if (confirmPassword && formData.owner_password !== confirmPassword) {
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
    (field: keyof SignupRequest) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
    <div className="w-full flex flex-col scale-90 md:scale-100 origin-top">
      <div className="text-center md:text-left mb-4">
        <h1 className="text-3xl font-bold text-neutral-900 mb-1 tracking-tight">
          Create an account.
        </h1>
        <p className="text-neutral-500 text-sm">
          Join the intelligent healthcare platform.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <AuthInput
            label="First Name"
            placeholder="John"
            value={formData.owner_first_name}
            onChange={handleChange("owner_first_name")}
            error={errors.owner_first_name}
            icon={<User size={16} />}
          />
          <AuthInput
            label="Last Name"
            placeholder="Doe"
            value={formData.owner_last_name}
            onChange={handleChange("owner_last_name")}
            error={errors.owner_last_name}
            icon={<User size={16} />}
          />
        </div>

        <AuthInput
          label="Work Email"
          type="email"
          placeholder="eg. name@organization.com"
          value={formData.owner_email}
          onChange={handleChange("owner_email")}
          error={errors.owner_email}
          icon={<Mail size={16} />}
        />

        <div className="grid grid-cols-2 gap-4">
          <AuthInput
            label="Organization Name"
            placeholder="Acme Health"
            value={formData.organization_name}
            onChange={handleChange("organization_name")}
            error={errors.organization_name}
            icon={<Building2 size={16} />}
          />
          <div className="space-y-1">
            <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-2">
              Organization Type
            </label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400">
                <Briefcase size={16} />
              </div>
              <select
                value={formData.organization_type}
                onChange={handleChange("organization_type")}
                className={`w-full pl-11 pr-4 py-3 border rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 transition-all ${
                  errors.organization_type
                    ? "border-red-300 bg-red-50"
                    : "border-neutral-200 bg-white"
                }`}
              >
                <option value="">Select type</option>
                <option value="hospital">Hospital</option>
                <option value="clinic">Clinic</option>
                <option value="pharmacy">Pharmacy</option>
                <option value="laboratory">Laboratory</option>
                <option value="insurance">Insurance Provider</option>
                <option value="research">Research Institution</option>
                <option value="other">Other</option>
              </select>
            </div>
            {errors.organization_type && (
              <p className="text-xs text-red-500 mt-1 ml-1">
                {errors.organization_type}
              </p>
            )}
          </div>
        </div>

        <AuthInput
          label="Phone"
          type="tel"
          placeholder="+234..."
          value={formData.phone}
          onChange={handleChange("phone")}
          error={errors.phone}
          icon={<Phone size={16} />}
        />

        <div className="grid grid-cols-2 gap-4">
          <div className="relative">
            <AuthInput
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={formData.owner_password}
              onChange={handleChange("owner_password")}
              error={errors.owner_password}
              icon={<Lock size={16} />}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-9 text-neutral-400 hover:text-neutral-900"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <AuthInput
            label="Confirm"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={errors.confirmPassword}
            icon={<Lock size={16} />}
          />
        </div>

        {apiError && (
          <div className="flex items-center gap-2 p-3 bg-red-50 rounded-2xl text-red-600 text-[10px] font-bold uppercase tracking-tight border border-red-100 italic">
            <AlertCircle size={14} />
            <p>{apiError}</p>
          </div>
        )}

        <div className="pt-2">
          <Button
            type="submit"
            className="w-full bg-neutral-900 text-white rounded-full py-4 text-sm font-bold hover:bg-neutral-800 shadow-xl shadow-neutral-900/10"
            isLoading={isLoading}
            size="lg"
          >
            Sign Up
          </Button>
        </div>
      </form>

      <p className="text-center text-sm text-neutral-500 mt-6">
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-neutral-900 font-bold hover:underline"
        >
          Log In
        </Link>
      </p>
    </div>
  );
}
