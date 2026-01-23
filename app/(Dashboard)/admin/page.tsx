"use client";

import React from "react";
import { Users, Flag, CheckCircle, UserPlus } from "lucide-react";
import { useAuthStore } from "@/app/stores/auth-store";

// Components
import StatCard from "@/components/admin/stat-card";
import CaseDistributionChart from "@/components/admin/distribution-chart";
import WorkerStatusTable from "@/components/admin/worker-table";
import ResolvedCasesList from "@/components/admin/resolved-list";

const MOCK_STATS = [
  {
    label: "Total Patients",
    value: "1,284",
    icon: Users,
    color: "text-blue-600",
  },
  { label: "Active Flags", value: "42", icon: Flag, color: "text-red-500" },
  {
    label: "Resolved Cases",
    value: "892",
    icon: CheckCircle,
    color: "text-green-500",
  },
  {
    label: "Unassigned Cases",
    value: "12",
    icon: UserPlus,
    color: "text-amber-500",
  },
];

export default function AdminDashboard() {
  const user = useAuthStore((state) => state.user);

  return (
    <div>
      {/* Page Title - Now part of the main content area */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#1A237E]">
          Organizational Overview
        </h1>
        <p className="text-gray-500 text-sm">
          Welcome back, {user?.first_name}. Here&apos;s what&apos;s happening
          today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {MOCK_STATS.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold mb-6 text-gray-800">
            Case Distribution
          </h2>
          <div className="h-75">
            <CaseDistributionChart />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold mb-4 text-gray-800">
            Recently Resolved
          </h2>
          <ResolvedCasesList />
        </div>
      </div>

      {/* Bottom Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50">
          <h2 className="text-lg font-semibold text-gray-800">
            Health Worker Status
          </h2>
        </div>
        <WorkerStatusTable />
      </div>
    </div>
  );
}
