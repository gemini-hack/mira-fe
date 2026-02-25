"use client";

import React, { useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Sidebar from "@/components/workers/SideBar";
import Header from "@/components/dashboard/Header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-neutral-50 overflow-hidden font-sans">
        {/* The updated Sidebar manages its own navigation items (Dashboard, 
            Appointments, Queue, Resolved) internally.
        */}
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          isMinimized={isMinimized}
          onToggleMinimize={() => setIsMinimized(!isMinimized)}
        />

        {/* Main Content Area 
            lg:ml-64 ensures the content pushes right to make room for 
            the fixed sidebar on desktop.
        */}
        <div
          className={`flex-1 flex flex-col min-w-0 ${isMinimized ? "lg:ml-20" : "lg:ml-[260px]"} transition-all duration-300`}
        >
          <Header
            onMenuClick={() => setIsSidebarOpen(true)}
            title="Care Dashboard"
            subtitle="Overview"
          />

          <main className="flex-1 overflow-y-auto p-4 md:p-8">
            <div className="max-w-7xl mx-auto">{children}</div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
