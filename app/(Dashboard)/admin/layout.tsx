"use client";

import React from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import SideBar from "@/components/admin/side-bar";
import TopBar from "@/components/admin/top-bar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-[#F8F9FC]">
        {/* Fixed Side Bar */}
        <SideBar />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col ml-64 transition-all duration-300">
          {/* Fixed Top Bar */}
          <TopBar />

          {/* Scrollable Page Content */}
          <main className="flex-1 overflow-y-auto p-8 mt-16">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
