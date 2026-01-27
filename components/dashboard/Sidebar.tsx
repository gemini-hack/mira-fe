"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

import { LayoutDashboard, Users, Calendar, Settings, X } from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  items: NavItem[];
}

export default function Sidebar({ isOpen, onClose, items }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-neutral-900 text-neutral-400 transition-transform duration-300 ease-in-out border-r border-neutral-800 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col p-4">
          {/* Logo Area */}
          <div className="mb-8 px-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white font-semibold tracking-tighter text-xl">
              mira.ai
            </div>
            <button
              onClick={onClose}
              className="lg:hidden p-1 hover:bg-white/10 rounded-md text-white transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Navigation Items */}
          <div className="space-y-1 flex-1">
            {items.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => onClose()}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
                    isActive
                      ? "bg-bio-lime text-neutral-900 font-medium shadow-lg shadow-bio-lime/20"
                      : "hover:bg-white/5 hover:text-white"
                  )}
                >
                  <item.icon
                    size={20}
                    className={`${
                      isActive
                        ? "text-neutral-900"
                        : "text-neutral-500 group-hover:text-white"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Bottom Actions */}
          <div className="mt-auto pt-4 border-t border-neutral-800">
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 hover:text-white transition-colors text-neutral-400">
              <Settings size={20} />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
