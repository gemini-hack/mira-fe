"use client";
import React from "react";
import { ListIcon as MenuIcon } from "@phosphor-icons/react";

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
            <MenuIcon size={20} weight="duotone" />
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
          {/* Icons and avatar removed as per request for later implementation */}
        </div>
      </div>
    </header>
  );
}
