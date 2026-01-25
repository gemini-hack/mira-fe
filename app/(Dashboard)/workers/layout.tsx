"use client";

import React, { useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Sidebar from "@/components/workers/SideBar";
import TopBar from "@/components/workers/TopBar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-[#F9FAFB] overflow-x-hidden">
        {/* Fixed Sidebar with State */}
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Main Content Area - Responsive margin */}
        <div className="flex-1 flex flex-col lg:ml-64 transition-all duration-300 min-w-0">
          <TopBar onMenuClick={() => setIsSidebarOpen(true)} />
          <main className="p-6 md:p-10 overflow-y-auto">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
