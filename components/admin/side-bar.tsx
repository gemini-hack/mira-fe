"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UploadCloud,
  LogOut,
  X,
  Database,
  //Calendar,
  Settings,
  Bot,
  //CalendarRange,
} from "lucide-react";
import { useLogout } from "@/app/hooks/use-auth";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Teams & Workers", href: "/admin/create-team", icon: Users },
  { label: "Manage Patients", href: "/admin/patients", icon: Database },
  //{ label: "Appointments", href: "/admin/appointments", icon: Calendar },
  { label: "AI Agents", href: "/admin/agents", icon: Bot },
  //{
  // label: "Schedule & Calendar",
  // href: "/admin/calender",
  //icon: CalendarRange,
  //},
  {
    label: "Upload Hospital Data",
    href: "/admin/upload-data",
    icon: UploadCloud,
  },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

interface SideBarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SideBar({ isOpen, onClose }: SideBarProps) {
  const pathname = usePathname();
  const logoutMutation = useLogout();

  return (
    <>
      {/* Mobile Overlay - Highest z-index below sidebar */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-60 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      <aside
        className={`
        fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-100 flex flex-col transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0 z-70" : "-translate-x-full z-70"} 
        lg:translate-x-0 lg:z-50
      `}
      >
        {/* Mobile Close Button */}
        <button
          onClick={onClose}
          className="lg:hidden absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600"
        >
          <X size={24} />
        </button>

        <div className="h-16 flex items-center px-6 border-b border-gray-100">
          <h1 className="text-2xl font-bold text-[#1A237E]">Mira</h1>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                  isActive
                    ? "bg-gray-50 text-[#1A237E] shadow-lg shadow-[#1A237E]/20"
                    : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                <item.icon size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100 bg-white">
          <button
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-colors font-bold disabled:opacity-50"
          >
            {logoutMutation.isPending ? (
              <div className="h-5 w-5 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
            ) : (
              <LogOut size={20} />
            )}
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
