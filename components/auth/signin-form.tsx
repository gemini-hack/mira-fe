"use client";

import { useState, FormEvent, ChangeEvent, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { LogIn, Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import AuthInput from "./auth-input";
import Button from "../ui/button";
import { useLogin } from "@/app/hooks/use-auth";

function SignInFormContent() {
  const loginMutation = useLogin();
  const searchParams = useSearchParams();

  // Check if user just successfully reset their password
  const isResetSuccess = searchParams.get("reset") === "success";

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.email) newErrors.email = "Email is required";
    if (!formData.password) newErrors.password = "Password is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange =
    (field: "email" | "password") => (e: ChangeEvent<HTMLInputElement>) => {
      setFormData((prev) => ({
        ...prev,
        [field]: e.target.value,
      }));
      if (errors[field]) setErrors({ ...errors, [field]: "" });
    };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    loginMutation.mutate({
      email: formData.email,
      password: formData.password,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-10 rounded-4xl shadow-2xl max-w-md w-full animate-in fade-in zoom-in duration-500 relative">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-blue-50 text-[#1A237E] rounded-3xl flex items-center justify-center mx-auto mb-6">
            <LogIn size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome Back
          </h1>
          <p className="text-sm text-gray-500">
            Please enter your credentials to access your dashboard.
          </p>
        </div>

        {/* Success Alert for Password Reset */}
        {isResetSuccess && (
          <div className="mb-6 flex items-center gap-3 p-4 bg-green-50 rounded-2xl text-green-700 text-sm font-medium border border-green-100 animate-in slide-in-from-top-2">
            <CheckCircle2 size={18} />
            <p>Password updated successfully! You can now log in.</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <AuthInput
            label="Work Email"
            placeholder="name@uuth.com"
            value={formData.email}
            onChange={handleChange("email")}
            error={errors.email}
          />

          <div className="relative">
            <AuthInput
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange("password")}
              error={errors.password}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-11.5 text-gray-400 hover:text-gray-600 transition-colors"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="flex justify-end -mt-3">
            <Link
              href="/forgot-password"
              className="text-sm font-bold text-[#1A237E] hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          {loginMutation.isError && (
            <div className="flex items-center gap-2 p-4 bg-red-50 rounded-2xl text-red-500 text-sm font-medium animate-in shake duration-300">
              <AlertCircle size={16} />
              <p>
                {(loginMutation.error as Error).message ||
                  "Invalid email or password"}
              </p>
            </div>
          )}

          <div className="pt-2">
            <Button
              type="submit"
              className="w-full py-4 text-lg"
              isLoading={loginMutation.isPending}
            >
              Sign In
            </Button>
          </div>
        </form>

        <p className="text-center text-sm text-gray-400 mt-10 font-medium">
          Don’t have an account yet?{" "}
          <Link
            href="/signup"
            className="text-[#1A237E] font-bold hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}

// Wrapped in Suspense because of useSearchParams
export default function SignInForm() {
  return (
    <Suspense fallback={null}>
      <SignInFormContent />
    </Suspense>
  );
}
