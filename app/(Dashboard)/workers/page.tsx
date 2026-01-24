"use client";

import React from "react";
import { useAuthStore } from "@/app/stores/auth-store";
import StatCard from "@/components/workers/StatCard";
import WelcomeBanner from "@/components/workers/WelcomeBanner";
import ActivityFeed from "@/components/workers/ActivityFeed";
import QuickActions from "@/components/workers/QuickActions";
import { Users, AlertCircle, Clock, CheckCircle2 } from "lucide-react";

function WorkersDashboard() {
  const user = useAuthStore((state) => state.user);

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
          value="32"
          icon={<Users size={18} className="text-[#6366F1]" />}
        />
        <StatCard
          title="Needs Attention"
          value="19"
          icon={<AlertCircle size={18} className="text-[#6366F1]" />}
          linkText="View queue"
          isActive
        />
        <StatCard
          title="Pending Actions"
          value="8"
          icon={<Clock size={18} className="text-[#F59E0B]" />}
        />
        <StatCard
          title="Resolved Today"
          value="5"
          icon={<CheckCircle2 size={18} className="text-[#10B981]" />}
        />
      </div>

      {/* Main Banner */}
      <WelcomeBanner count={32} />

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
