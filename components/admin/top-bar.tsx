"use client";

import React from "react";
import { ListIcon as Menu, BellIcon } from "@phosphor-icons/react";
import { useAuthStore } from "@/app/stores/auth-store";

interface TopBarProps {
  onMenuClick: () => void;
}

export default function TopBar({ onMenuClick }: TopBarProps) {
  const user = useAuthStore((state) => state.user);

  return (
    <header className="h-16 border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-40 px-4 lg:px-8 flex items-center justify-between">
      <div className="flex items-center gap-4">
        {/* Mobile Hamburger Button - High z-index to ensure clickability */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onMenuClick();
          }}
          className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors relative z-50 pointer-events-auto"
        >
          <Menu size={24} weight="duotone" />
        </button>

        <span className="hidden md:inline font-medium text-gray-400 uppercase text-[10px] tracking-widest">
          Admin Panel
        </span>
      </div>

      <div className="flex items-center gap-3 md:gap-6">
        <button className="relative p-2 text-gray-400 hover:text-[#1A237E] transition-colors">
          <BellIcon size={20} weight="duotone" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-gray-100">
          <div className="text-right hidden sm:block">
            <p className="text-[13px] font-medium text-gray-900 leading-none">
              {user?.first_name} {user?.last_name}
            </p>
            <p className="text-[10px] text-gray-400 uppercase font-medium mt-1">
              {user?.role}
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1A237E] font-medium">
            {user?.first_name?.[0]}
          </div>
        </div>
      </div>
    </header>
  );
}
