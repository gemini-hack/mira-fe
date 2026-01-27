"use client";
import React from "react";
import { Menu, Bell } from "lucide-react";

interface HeaderProps {
  onMenuClick: () => void;
  title?: string;
  subtitle?: string;
}

export default function Header({ onMenuClick, title, subtitle }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full bg-neutral-50/80 backdrop-blur-xl border-b border-neutral-200/50">
      <div className="flex h-16 items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 hover:bg-neutral-100 rounded-lg text-neutral-600 transition-colors"
          >
            <Menu size={20} />
          </button>

          <div className="hidden md:block">
            {title && (
              <h1 className="text-lg font-semibold text-neutral-900">
                {title}
              </h1>
            )}
            {subtitle && <p className="text-xs text-neutral-500">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button className="relative p-2 hover:bg-neutral-100 rounded-full transition-colors text-neutral-500">
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
          </button>

          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-neutral-200 to-neutral-300 border-2 border-white shadow-sm ring-1 ring-neutral-100"></div>
        </div>
      </div>
    </header>
  );
}
