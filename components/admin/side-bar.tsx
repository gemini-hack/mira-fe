"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, UploadCloud, LogOut } from "lucide-react";
import { useLogout } from "@/app/hooks/use-auth";

const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Create Teams & Workers",
    href: "/admin/create-team", // You will need to create this page
    icon: Users,
  },
  {
    label: "Upload Hospital Data",
    href: "/admin/upload-data", // You will need to create this page
    icon: UploadCloud,
  },
];

export default function SideBar() {
  const pathname = usePathname();
  const logoutMutation = useLogout();

  return (
    <aside className="w-64 bg-white border-r border-gray-100 fixed h-full z-10 flex flex-col">
      {/* Logo / Brand Title */}
      <div className="h-16 flex items-center px-6 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-[#1A237E]">Mira</h1>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {NAV_ITEMS.map((item) => {
          // Check if this link is active. We use exact match for dashboard,
          // and startsWith for sub-pages.
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${
                isActive
                  ? "bg-[#1A237E] text-white"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <item.icon size={20} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Logout Section at the Bottom */}
      <div className="p-4 border-t border-gray-100 mt-auto">
        <button
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors font-medium disabled:opacity-50"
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
  );
}
