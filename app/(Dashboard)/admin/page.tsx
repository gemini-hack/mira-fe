"use client";

import React from "react";
import {
  UsersThreeIcon,
  WarningCircleIcon,
  FlagIcon,
  PulseIcon,
} from "@phosphor-icons/react";
import { useAuthStore } from "@/app/stores/auth-store";
import { useQuery } from "@tanstack/react-query";
import { getAdminAnalytics } from "@/app/lib/api/admin-analytics";

// Components
import EnhancedStatCard from "@/components/dashboard/EnhancedStatCard";
import WorkerStatusTable from "@/components/admin/worker-table";
import ResolvedCasesList from "@/components/admin/resolved-list";
import CaseDistributionChart from "@/components/admin/distribution-chart";

export default function AdminDashboard() {
  const user = useAuthStore((state) => state.user);

  // Fetch real data from the analytics endpoint
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: getAdminAnalytics,
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <WarningCircleIcon className="text-red-500 mb-4" size={48} />
        <h2 className="text-xl font-semibold text-gray-800">
          Failed to load dashboard
        </h2>
        <p className="text-gray-500">{(error as Error).message}</p>
      </div>
    );
  }

  return (
    <div className="pb-12 max-w-[1600px] mx-auto">
      {/* Greeting Section */}
      <div className="mb-10">
        <div className="group cursor-pointer w-fit">
          <h1 className="text-[24px] font-semibold text-gray-900 flex items-center gap-2 leading-none mb-1 cursor-pointer transition-colors">
            {user?.first_name} {user?.last_name}
          </h1>
          <p className="text-gray-500 text-[14px] font-medium font-sans">
            Welcome back to {data?.organization_name || "Mira"}. Here&apos;s
            your clinical overview.
          </p>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 relative z-10">
        <EnhancedStatCard
          title="Total Patients"
          value={isLoading ? "..." : data?.patients.total_active || "0"}
          subtext="Total active patients"
          infoText="All active patients across your organization"
          icon={<UsersThreeIcon size={22} weight="duotone" />}
          isLoading={isLoading}
        />
        <EnhancedStatCard
          title="Critical Alerts"
          value={isLoading ? "..." : data?.alerts.critical_count || "0"}
          subtext="Urgent intervention needed"
          infoText="Alerts requiring immediate clinical intervention"
          icon={
            <WarningCircleIcon
              size={22}
              weight="duotone"
              className="text-red-500"
            />
          }
          isLoading={isLoading}
        />
        <EnhancedStatCard
          title="High Priority"
          value={isLoading ? "..." : data?.alerts.high_priority_count || "0"}
          subtext="Priority care monitoring"
          infoText="Cases flagged for priority monitoring by Mira"
          icon={
            <FlagIcon size={22} weight="duotone" className="text-orange-500" />
          }
          isLoading={isLoading}
        />
        <EnhancedStatCard
          title="Pending Actions"
          value={isLoading ? "..." : data?.agents.actions_pending || "0"}
          subtext="Automated care tasks"
          infoText="Tasks pending staff review"
          icon={
            <PulseIcon
              size={22}
              weight="duotone"
              className="text-emerald-500"
            />
          }
          isLoading={isLoading}
        />
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Chart */}
        <div className="lg:col-span-2">
          <div className="bg-white/80 backdrop-blur-xl rounded-[24px] border border-gray-100 shadow-sm p-8 h-full relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
            <div className="relative z-10 h-full">
              <CaseDistributionChart />
            </div>
          </div>
        </div>

        {/* Right Column - Recently Resolved */}
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between mb-4 px-1">
            <h2 className="text-[16px] font-semibold text-gray-900 tracking-tight">
              Recently resolved
            </h2>
          </div>
          <div className="bg-white/80 backdrop-blur-xl rounded-[24px] border border-gray-100 shadow-sm overflow-hidden flex-1 p-6 flex flex-col relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
            <div className="relative z-10 flex-1 flex flex-col h-full overflow-hidden">
              <ResolvedCasesList />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12">
        {/* Table Section */}
        <div>
          <div className="flex items-center justify-between mb-4 px-1">
            <h2 className="text-[16px] font-semibold text-gray-900 tracking-tight">
              Staff clinical overview
            </h2>
          </div>
          <div className="bg-white/80 backdrop-blur-xl rounded-[24px] border border-gray-100 shadow-sm overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
            <div className="relative z-10">
              <WorkerStatusTable />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
