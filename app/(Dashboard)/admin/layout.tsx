"use client";

import React, { useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import SideBar from "@/components/admin/side-bar";
import TopBar from "@/components/admin/top-bar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-[#F8F9FC] overflow-hidden">
        {/* Pass state and close function to SideBar */}
        <SideBar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Main Content Area: Use lg:ml-64 to only apply margin on desktop */}
        <div className="flex-1 flex flex-col min-w-0 lg:ml-64 transition-all duration-300">
          {/* Pass open function to TopBar */}
          <TopBar onMenuClick={() => setIsSidebarOpen(true)} />

          {/* Scrollable Page Content */}
          <main className="flex-1 overflow-y-auto p-4 md:p-8">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
