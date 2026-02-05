"use client";

import React from "react";
import { useAuthStore } from "@/app/stores/auth-store";
import StatCard from "@/components/workers/StatCard";
import WelcomeBanner from "@/components/workers/WelcomeBanner";
import ActivityFeed from "@/components/workers/ActivityFeed";
import QuickActions from "@/components/workers/QuickActions";
import { Users, AlertCircle, Clock, CheckCircle2 } from "lucide-react";
import { useWorkersDashboard } from "@/app/hooks/use-workers-dashboard";

function WorkersDashboard() {
  const user = useAuthStore((state) => state.user);

  const { data, isLoading, isError, error } = useWorkersDashboard();

  // Format current date: "January 22, 2026"
  const currentDate = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="max-w-300 mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Top Header */}
      <div>
        <h1 className="text-[28px] font-bold text-[#111827]">
          Welcome {user?.first_name || "Alex"}!
        </h1>
        <p className="text-[#6B7280] text-sm mt-1">
          Here&apos;s your patient care overview for {currentDate}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Patients"
          value={(data?.total_patients ?? 0).toString()}
          icon={<Users size={18} className="text-[#6366F1]" />}
          isLoading={isLoading}
        />
        <StatCard
          title="Needs Attention"
          value={(data?.needs_attention ?? 0).toString()}
          icon={<AlertCircle size={18} className="text-[#6366F1]" />}
          linkText="View queue"
          isActive
          isLoading={isLoading}
        />
        <StatCard
          title="Pending Actions"
          value={(data?.pending_actions ?? 0).toString()}
          icon={<Clock size={18} className="text-[#F59E0B]" />}
          isLoading={isLoading}
        />
        <StatCard
          title="Resolved Today"
          value={(data?.resolved_today ?? 0).toString()}
          icon={<CheckCircle2 size={18} className="text-[#10B981]" />}
          isLoading={isLoading}
        />
      </div>

      {/* Main Banner */}
      <WelcomeBanner count={isLoading ? 0 : (data?.total_patients ?? 0)} />

      {isError && (
        <div className="flex flex-col items-center justify-center h-40 text-center text-red-500">
          <p>{(error as Error)?.message || "Failed to load dashboard"}</p>
        </div>
      )}

      {/* Bottom Layout: Activity and Actions */}
      <div className="grid grid-cols-1 gap-8">
        <ActivityFeed />
        <QuickActions />
      </div>
    </div>
  );
}

// Wrap the component with ProtectedRoute before exporting
export default function ProtectedWorkersDashboard() {
  return <WorkersDashboard />;
}
