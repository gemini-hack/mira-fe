"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import AuthInput from "./auth-input";
import Button from "../ui/button";
import { useLogin } from "@/app/hooks/use-auth";
import Link from "next/link";

export default function SignInForm() {
  const loginMutation = useLogin();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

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
    <form onSubmit={handleSubmit} className="space-y-4">
      <AuthInput
        label="Email"
        value={formData.email}
        onChange={handleChange("email")}
        error={errors.email}
      />

      <AuthInput
        label="Password"
        type="password"
        value={formData.password}
        onChange={handleChange("password")}
        error={errors.password}
      />

      {loginMutation.isError && (
        <p className="text-sm text-red-500">
          {(loginMutation.error as Error).message}
        </p>
      )}

      <div className="flex justify-between items-center">
        <Link
          href="/forgot-password"
          className="text-sm text-blue-600 hover:underline"
        >
          Forgot Password?
        </Link>
      </div>

      <Button type="submit" isLoading={loginMutation.isPending}>
        Sign In
      </Button>

      <p className="text-sm text-center mt-4">
        Don’t have an account yet?{" "}
        <Link href="/signup" className="text-blue-600 hover:underline">
          Sign Up
        </Link>
      </p>
    </form>
  );
}
