"use client";

import React from "react";
import {
  UsersThreeIcon,
  WarningCircleIcon,
  ClockIcon,
  CheckCircleIcon,
  CaretDownIcon,
} from "@phosphor-icons/react";
import { useAuthStore } from "@/app/stores/auth-store";
import { useWorkersDashboard } from "@/app/hooks/use-workers-dashboard";

// Components
import EnhancedStatCard from "@/components/dashboard/EnhancedStatCard";
import ActivityFeed from "@/components/workers/ActivityFeed";
import QuickActions from "@/components/workers/QuickActions";

function WorkersDashboard() {
  const user = useAuthStore((state) => state.user);
  const { data, isLoading, isError, error } = useWorkersDashboard();

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center text-red-500">
        <p>{(error as Error)?.message || "Failed to load dashboard"}</p>
      </div>
    );
  }

  return (
    <div className="pb-10">
      {/* Greeting Section */}
      <div className="mb-8">
        <div className="flex items-center gap-2 group cursor-pointer mb-1 w-fit">
          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center border border-indigo-200 text-indigo-700 font-bold text-[12px]">
            {user?.first_name?.charAt(0)}
            {user?.last_name?.charAt(0)}
          </div>
          <h1 className="text-[22px] font-semibold text-black flex items-center gap-1.5 leading-none">
            {user?.first_name} {user?.last_name}
            <CaretDownIcon
              size={18}
              weight="duotone"
              className="text-gray-400 group-hover:text-black transition-colors"
            />
          </h1>
        </div>
        <p className="text-gray-400 text-[13px] font-medium font-sans">
          Welcome back, {user?.first_name}. Here&apos;s your clinical caseload
          and patient care overview.
        </p>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <EnhancedStatCard
          title="Total Patients"
          value={isLoading ? "..." : (data?.total_patients ?? 0).toString()}
          subtext="Assigned active patients"
          infoText="Number of active patients currently assigned to you"
          icon={<UsersThreeIcon size={18} weight="duotone" />}
          isLoading={isLoading}
        />
        <EnhancedStatCard
          title="Needs Attention"
          value={isLoading ? "..." : (data?.needs_attention ?? 0).toString()}
          subtext="Critical patient alerts"
          infoText="Patients flagged with critical or urgent alerts"
          icon={
            <WarningCircleIcon
              size={18}
              weight="duotone"
              className="text-red-500"
            />
          }
          rightLabel="View Queue"
          isLoading={isLoading}
        />
        <EnhancedStatCard
          title="Pending Actions"
          value={isLoading ? "..." : (data?.pending_actions ?? 0).toString()}
          subtext="Scheduled care tasks"
          infoText="Care tasks awaiting your review or action"
          icon={
            <ClockIcon size={18} weight="duotone" className="text-blue-500" />
          }
          isLoading={isLoading}
        />
        <EnhancedStatCard
          title="Resolved Today"
          value={isLoading ? "..." : (data?.resolved_today ?? 0).toString()}
          subtext="Completed care actions"
          infoText="Actions completed by you or the AI agent today"
          icon={
            <CheckCircleIcon
              size={18}
              weight="duotone"
              className="text-emerald-500"
            />
          }
          isLoading={isLoading}
        />
      </div>

      {/* Activity Feed */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden p-6">
        <ActivityFeed />
      </div>

      {/* Quick Actions */}
      <div className="mt-10">
        <QuickActions />
      </div>
    </div>
  );
}

export default function ProtectedWorkersDashboard() {
  return <WorkersDashboard />;
}
