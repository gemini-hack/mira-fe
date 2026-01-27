"use client";
import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
  ({ label, error, icon, className, ...props }, ref) => {
    return (
      <div className="w-full">
        <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 ml-1">
          {label}
        </label>
        <div className="relative group">
          {icon && (
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 group-focus-within:text-neutral-900 transition-colors pointer-events-none">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={cn(
              "w-full px-4 py-2 rounded-lg border bg-gray-50/50 text-neutral-900 placeholder:text-neutral-300 focus:outline-none transition-all duration-200 border-neutral-200/60 focus:bg-white focus:border-neutral-900 focus:shadow-sm hover:border-neutral-300",
              icon && "pl-11",
              error && "border-red-500 focus:border-red-600 bg-red-50/50",
              className
            )}
            {...props}
          />
        </div>
        {error && (
          <p className="mt-1.5 ml-4 text-[10px] font-bold text-red-500 uppercase tracking-tight">
            {error}
          </p>
        )}
      </div>
    );
  }
);

AuthInput.displayName = "AuthInput";

export default AuthInput;
