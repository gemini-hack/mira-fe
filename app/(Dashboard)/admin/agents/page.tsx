"use client";

import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Play,
  Activity,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Loader2,
  RefreshCcw,
} from "lucide-react";
import { agentsApi } from "@/app/lib/api/agents";
import { toast } from "sonner";

export default function AgentsPage() {
  const queryClient = useQueryClient();
  const [isTriggering, setIsTriggering] = useState(false);

  /* ---------------- 1. HELPERS ---------------- */

  // Determine time of day for the dynamic button text
  const timeOfDay = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "MORNING";
    if (hour < 17) return "AFTERNOON";
    return "EVENING";
  }, []);

  /* ---------------- 2. DATA FETCHING ---------------- */

  const { data: alerts, isLoading: loadingAlerts } = useQuery({
    queryKey: ["agent-alerts"],
    queryFn: () => agentsApi.getAlerts({ limit: 10 }),
    refetchInterval: 30000,
  });

  const { data: actions, isLoading: loadingActions } = useQuery({
    queryKey: ["agent-actions"],
    queryFn: () => agentsApi.getActions({ limit: 10 }),
  });

  /* ---------------- 3. MUTATIONS ---------------- */

  const triggerMutation = useMutation({
    mutationFn: () => agentsApi.triggerRounds(),
    onSuccess: (cycleId) => {
      toast.success(`Analysis Cycle Started: ${cycleId.substring(0, 8)}`);
      setIsTriggering(false);
    },
    onError: () => {
      toast.error(`Failed to trigger ${timeOfDay.toLowerCase()} rounds`);
      setIsTriggering(false);
    },
  });

  const handleTriggerRounds = () => {
    setIsTriggering(true);
    triggerMutation.mutate();
  };

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#1A237E] flex items-center gap-3">
            Agent Command Center
          </h1>
          <p className="text-gray-500 font-medium">
            Monitor and control autonomous clinical intelligence.
          </p>
        </div>

        <button
          onClick={handleTriggerRounds}
          disabled={isTriggering}
          className="flex items-center justify-center gap-3 bg-[#1A237E] hover:bg-blue-800 text-white px-8 py-4 rounded-2xl font-black transition-all shadow-lg shadow-blue-900/20 disabled:opacity-70 min-w-70"
        >
          {isTriggering ? (
            <Loader2 className="animate-spin" />
          ) : (
            <Play fill="currentColor" size={18} />
          )}
          TRIGGER {timeOfDay} ROUNDS
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Active Alerts */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <AlertTriangle className="text-amber-500" /> Critical Alerts
            </h2>
            <span className="text-xs font-black bg-amber-100 text-amber-700 px-3 py-1 rounded-full uppercase">
              {alerts?.length || 0} Pending
            </span>
          </div>

          <div className="grid gap-4">
            {loadingAlerts
              ? [1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-24 bg-gray-100 animate-pulse rounded-2xl"
                  />
                ))
              : alerts?.map((alert) => (
                  <div
                    key={alert.id}
                    className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4"
                  >
                    <div
                      className={`p-3 rounded-xl ${
                        alert.severity === "high"
                          ? "bg-red-50 text-red-600"
                          : "bg-blue-50 text-blue-600"
                      }`}
                    >
                      <ShieldCheck size={24} />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <h3 className="font-bold text-gray-900">
                          {alert.title}
                        </h3>
                        <span className="text-[10px] font-black text-gray-400 uppercase">
                          {new Date(alert.created_at).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {alert.description}
                      </p>
                    </div>
                  </div>
                ))}
          </div>
        </div>

        {/* Right: Real-time Action Logs */}
        <div className="bg-gray-50 rounded-4xl p-6 border border-gray-100 h-fit">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Activity className="text-blue-600" size={20} /> Action Log
            </h2>
            <button
              onClick={() =>
                queryClient.invalidateQueries({ queryKey: ["agent-actions"] })
              }
            >
              <RefreshCcw
                size={16}
                className="text-gray-400 hover:rotate-180 transition-all duration-500"
              />
            </button>
          </div>

          <div className="space-y-6">
            {loadingActions ? (
              <Loader2 className="animate-spin mx-auto text-gray-300" />
            ) : (
              actions?.map((action) => (
                <div
                  key={action.id}
                  className="relative pl-6 border-l-2 border-white"
                >
                  <div
                    className={`absolute -left-2.25 top-0 w-4 h-4 rounded-full border-4 border-gray-50 ${
                      action.status === "executed"
                        ? "bg-green-500"
                        : "bg-blue-500"
                    }`}
                  />
                  <div className="mb-1 flex justify-between">
                    <span className="text-[10px] font-black uppercase text-gray-400 tracking-tighter">
                      {action.action_type}
                    </span>
                    {action.status === "executed" && (
                      <CheckCircle2 size={12} className="text-green-500" />
                    )}
                  </div>
                  <p className="text-[12px] font-bold text-gray-700 leading-tight">
                    {action.ai_reasoning.substring(0, 80)}...
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600"
                        style={{ width: `${action.confidence_score * 100}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-black text-gray-400">
                      {(action.confidence_score * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
