"use client";

import React from "react";
import { Users, Flag, CheckCircle, UserPlus, AlertCircle } from "lucide-react";
import { useAuthStore } from "@/app/stores/auth-store";
import { useQuery } from "@tanstack/react-query";
import { getAdminAnalytics } from "@/app/lib/api/admin-analytics";

// Components
import StatCard from "@/components/admin/stat-card";
import CaseDistributionChart from "@/components/admin/distribution-chart";
import WorkerStatusTable from "@/components/admin/worker-table";
import ResolvedCasesList from "@/components/admin/resolved-list";

export default function AdminDashboard() {
  const user = useAuthStore((state) => state.user);

  // Fetch real data from the analytics endpoint
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: getAdminAnalytics,
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  // Map the API data to the StatCard format
  const stats = [
    {
      label: "Total Patients",
      value: data?.patients.total_active.toLocaleString() || "0",
      icon: Users,
      color: "text-blue-600",
    },
    {
      label: "Critical Alerts",
      value: data?.alerts.critical_count.toString() || "0",
      icon: Flag,
      color: "text-red-500",
    },
    {
      label: "High Priority",
      value: data?.alerts.high_priority_count.toString() || "0",
      icon: CheckCircle,
      color: "text-green-500",
    },
    {
      label: "Pending Actions",
      value: data?.agents.actions_pending.toString() || "0",
      icon: UserPlus,
      color: "text-amber-500",
    },
  ];

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <AlertCircle className="text-red-500 mb-4" size={48} />
        <h2 className="text-xl font-bold text-gray-800">
          Failed to load dashboard
        </h2>
        <p className="text-gray-500">{(error as Error).message}</p>
      </div>
    );
  }

  return (
    <div>
      {/* Page Title */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#1A237E]">
          {data?.organization_name || "Organizational"} Overview
        </h1>
        <p className="text-gray-500 text-sm">
          Welcome back, {user?.first_name}. Here&apos;s what&apos;s happening
          today.
        </p>
      </div>

      {/* Stats Grid - Shows Skeletons or 0s during loading */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className={isLoading ? "animate-pulse" : ""}>
            <StatCard
              label={stat.label}
              value={isLoading ? "..." : stat.value}
              icon={stat.icon}
              color={stat.color}
            />
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-gray-800">
              Case Distribution
            </h2>
            <span className="text-xs text-gray-400">
              Last updated:{" "}
              {data ? new Date(data.generated_at).toLocaleTimeString() : "..."}
            </span>
          </div>
          <div className="h-75">
            {/* Pass dynamic data to chart if your chart component supports it */}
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
