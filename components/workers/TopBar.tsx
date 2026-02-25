"use client";

import React from "react";
import { ListIcon as MenuIcon } from "@phosphor-icons/react";
import { useAuthStore } from "@/app/stores/auth-store";

interface TopBarProps {
  onMenuClick: () => void;
}

export default function TopBar({ onMenuClick }: TopBarProps) {
  const user = useAuthStore((s) => s.user);

  const getInitials = () => {
    if (!user?.first_name) return "Ar";
    const first = user.first_name.charAt(0);
    const last = user.last_name ? user.last_name.charAt(0) : "";
    return `${first}${last}`.toUpperCase();
  };

  return (
    <header className="h-16 bg-white/80 backdrop-blur-md border-b border-gray-200 flex items-center justify-between lg:justify-end px-4 md:px-8 sticky top-0 z-40">
      {/* Hamburger Menu (Mobile Only) */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onMenuClick();
        }}
        className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors relative z-50 pointer-events-auto"
      >
        <MenuIcon size={24} weight="duotone" />
      </button>

      <div className="flex items-center gap-3">
        {/* Text Container */}
        <div className="text-right">
          <p className="text-[13px] font-medium text-[#111827] leading-tight">
            {user?.first_name} {user?.last_name}
          </p>
          <p className="text-[10px] text-[#9CA3AF] font-medium uppercase tracking-wider">
            {user?.role?.replace("_", " ") || "Staff"}
          </p>
        </div>

        {/* Avatar Circle */}
        <div className="h-9 w-9 rounded-full bg-[#1A237E] flex items-center justify-center text-white font-medium text-xs border border-[#1A237E]">
          {getInitials()}
        </div>
      </div>
    </header>
  );
}
