"use client";

import React from "react";
import { useAuthStore } from "@/app/stores/auth-store";

export default function TopBar() {
  const user = useAuthStore((state) => state.user);

  // Create initials from the user's ID (or name if you have it)
  const initials = user?.id ? user.id.substring(0, 2).toUpperCase() : "AD";

  return (
    <header className="h-16 bg-white border-b border-gray-100 fixed top-0 right-0 left-64 z-10 flex items-center justify-end px-8">
      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="font-bold text-[#1A237E] text-sm">
            {user?.id || "Admin User"}
          </p>
          <p className="text-xs text-gray-500">Care Coordinator</p>
        </div>
        <div className="h-10 w-10 rounded-full bg-[#1A237E] text-white flex items-center justify-center font-bold">
          {initials}
        </div>
      </div>
    </header>
  );
}
