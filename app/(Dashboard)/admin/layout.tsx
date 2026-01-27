"use client";

import React, { useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import { LayoutDashboard, Users, UserPlus, FileText } from "lucide-react";

const adminNavItems = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Manage Team", href: "/admin/manage-team", icon: Users },
  { label: "Create Team", href: "/admin/create-team", icon: UserPlus },
  { label: "Patients", href: "/admin/patients", icon: FileText },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-neutral-50 overflow-hidden font-sans">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          items={adminNavItems}
        />

        <div className="flex-1 flex flex-col min-w-0 lg:ml-64 transition-all duration-300">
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
