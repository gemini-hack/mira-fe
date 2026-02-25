"use client";

import React, { useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import SideBar from "@/components/admin/side-bar";
import Header from "@/components/dashboard/Header";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-neutral-50 overflow-hidden font-sans">
        {/* TypeScript is now happy because 'items' is optional in SideBar */}
        <SideBar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          isMinimized={isMinimized}
          onToggleMinimize={() => setIsMinimized(!isMinimized)}
        />

        <div
          className={`flex-1 flex flex-col min-w-0 ${isMinimized ? "lg:ml-20" : "lg:ml-[260px]"} transition-all duration-300`}
        >
          <Header
            onMenuClick={() => setIsSidebarOpen(true)}
            title="Admin Dashboard"
            subtitle="Manage your team and patients"
          />

          <main className="flex-1 overflow-y-auto p-4 md:p-8">
            <div className="max-w-7xl mx-auto">{children}</div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
