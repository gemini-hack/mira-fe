"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ListTodo,
  CheckSquare,
  LogOut,
  X,
  Calendar,
} from "lucide-react";
import { useAuthStore } from "@/app/stores/auth-store";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const clearAuth = useAuthStore((s) => s.clearAuth);

  const menuItems = [
    {
      name: "Dashboard",
      href: "/workers",
      icon: <LayoutDashboard size={20} />,
    },
    {
      name: "Appointments",
      href: "/workers/appointments",
      icon: <Calendar size={20} />,
    },
    {
      name: "Daily Care Queue",
      href: "/workers/queue",
      icon: <ListTodo size={20} />,
    },
    {
      name: "Resolved",
      href: "/workers/resolved",
      icon: <CheckSquare size={20} />,
    },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-60 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-screen w-64 border-r border-gray-100 flex flex-col bg-white transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0 z-70" : "-translate-x-full z-70"}
          lg:translate-x-0 lg:z-50
        `}
      >
        {/* Mobile Close Button */}
        <button
          onClick={onClose}
          className="lg:hidden absolute top-5 right-5 text-gray-400 hover:text-gray-600 p-2"
        >
          <X size={24} />
        </button>

        {/* Brand Logo */}
        <div className="p-8">
          <h1 className="text-2xl font-bold text-[#1A237E]">Mira</h1>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            // Check if this is the base dashboard link
            const isDashboard = item.href === "/workers";

            // If it's the dashboard, only highlight on exact match.
            // For other items, highlight if the pathname starts with the href (to support sub-pages).
            const isActive = isDashboard
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${
                  isActive
                    ? "bg-[#1A237E] text-white shadow-lg shadow-blue-900/20"
                    : "text-[#6B7280] hover:bg-gray-50 hover:text-[#1A237E]"
                }`}
              >
                <span className={isActive ? "text-white" : "text-[#9CA3AF]"}>
                  {item.icon}
                </span>
                <span className="text-sm">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout Section */}
        <div className="p-4 border-t border-gray-100 bg-white">
          <button
            onClick={() => clearAuth()}
            className="flex items-center gap-3 w-full px-4 py-3 text-[#EF4444] font-semibold hover:bg-red-50 rounded-xl transition-colors"
          >
            <LogOut size={20} />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
