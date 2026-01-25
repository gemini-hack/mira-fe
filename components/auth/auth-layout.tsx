"use client";

import { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 overflow-y-auto py-12 px-4">
      {/* Background Decor (Optional subtle glow) */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-[#1A237E]/5 blur-[120px]" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-[#1A237E]/5 blur-[120px]" />
      </div>

      {/* Form Container */}
      <div className="relative z-10 w-full max-w-md lg:max-w-xl">
        {children}
      </div>
    </div>
  );
}
