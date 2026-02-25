"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  PlayIcon,
  PulseIcon as ActivityIcon,
  WarningIcon as AlertTriangleIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  CircleNotchIcon as Loader2Icon,
  ArrowsClockwiseIcon as RefreshCcwIcon,
  TargetIcon,
  HourglassIcon,
  GitBranchIcon,
} from "@phosphor-icons/react";
import {
  agentsApi,
  AgentAction,
  AgentAlert,
  AgentThoughtEvent,
  JsonObject,
} from "@/app/lib/api/agents";

/** Shape returned by react-query cache — either a raw array or a wrapped response object. */
type WrappedResponse<T> = T[] | { data: T[] | { actions?: T[]; alerts?: T[] } };
import { toast } from "sonner";
import EnhancedStatCard from "@/components/dashboard/EnhancedStatCard";
import DecisionTraceModal from "@/components/dashboard/DecisionTraceModal";
import ResolveActionModal from "@/components/dashboard/ResolveActionModal";

export default function AgentsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"live" | "alerts" | "history">(
    "live"
  );
  const [isTriggering, setIsTriggering] = useState(false);
  const [activeCycleId, setActiveCycleId] = useState<string | null>(null);
  const [thoughtEvents, setThoughtEvents] = useState<AgentThoughtEvent[]>([]);

  // Trace Modal State
  const [selectedTrace, setSelectedTrace] = useState<JsonObject | null>(null);
  const [isTraceModalOpen, setIsTraceModalOpen] = useState(false);

  // Date Filter State
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Resolve Modal State
  const [isResolveModalOpen, setIsResolveModalOpen] = useState(false);
  const [actionToResolve, setActionToResolve] = useState<string | null>(null);

  // Determine time of day for the dynamic button text
  const timeOfDay = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "MORNING";
    if (hour < 17) return "AFTERNOON";
    return "EVENING";
  }, []);

  /* ---------------- 2. DATA FETCHING ---------------- */

  const { data: alertsRaw, isLoading: loadingAlerts } = useQuery({
    queryKey: ["agent-alerts"],
    queryFn: () => agentsApi.getAlerts({ limit: 10 }),
    refetchInterval: 30000,
  });

  const { data: actionsRaw, isLoading: loadingActions } = useQuery({
    queryKey: ["agent-actions"],
    queryFn: () => agentsApi.getActions({ limit: 20 }),
  });

  const { data: resolvedActionsRaw, isLoading: loadingResolved } = useQuery({
    queryKey: ["agent-resolved", fromDate, toDate],
    queryFn: () =>
      agentsApi.getResolvedActions({
        limit: 50,
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
      }),
    enabled: activeTab === "history",
  });

  // The API layer now handles unwrapping. These are safety fallbacks.
  const alerts = useMemo(() => {
    if (!alertsRaw) return [];
    if (Array.isArray(alertsRaw)) return alertsRaw;
    const r = alertsRaw as WrappedResponse<AgentAlert>;
    if (!Array.isArray(r) && typeof r === "object" && "data" in r) {
      const d = r.data;
      if (Array.isArray(d)) return d;
      if (
        d &&
        typeof d === "object" &&
        "alerts" in d &&
        Array.isArray(d.alerts)
      )
        return d.alerts;
    }
    return [];
  }, [alertsRaw]);

  const actions = useMemo(() => {
    if (!actionsRaw) return [];
    if (Array.isArray(actionsRaw)) return actionsRaw;
    const r = actionsRaw as WrappedResponse<AgentAction>;
    if (!Array.isArray(r) && typeof r === "object" && "data" in r) {
      const d = r.data;
      if (Array.isArray(d)) return d;
      if (
        d &&
        typeof d === "object" &&
        "actions" in d &&
        Array.isArray(d.actions)
      )
        return d.actions;
    }
    return [];
  }, [actionsRaw]);

  const resolvedActions = useMemo(() => {
    if (!resolvedActionsRaw) return [];
    if (Array.isArray(resolvedActionsRaw)) return resolvedActionsRaw;
    const r = resolvedActionsRaw as WrappedResponse<AgentAction>;
    if (!Array.isArray(r) && typeof r === "object" && "data" in r) {
      const d = r.data;
      if (Array.isArray(d)) return d;
      if (
        d &&
        typeof d === "object" &&
        "actions" in d &&
        Array.isArray(d.actions)
      )
        return d.actions;
    }
    return [];
  }, [resolvedActionsRaw]);

  /* ---------------- 3. MUTATIONS ---------------- */

  const triggerMutation = useMutation({
    mutationFn: () => agentsApi.triggerRounds(),
    onSuccess: (response: string) => {
      const cycleId = response || "simulated-cycle";
      toast.success(`Analysis Cycle Started`);
      setIsTriggering(false);
      setActiveCycleId(cycleId);
      setThoughtEvents([]);
    },
    onError: () => {
      toast.error(`Failed to trigger ${timeOfDay.toLowerCase()} rounds`);
      setIsTriggering(false);
    },
  });

  const resolveActionMutation = useMutation({
    mutationFn: ({ actionId, reason }: { actionId: string; reason: string }) =>
      agentsApi.resolveAction(actionId, reason),
    onMutate: async ({ actionId }) => {
      // Cancel any inflight refetches so they don't overwrite our optimistic update
      await queryClient.cancelQueries({ queryKey: ["agent-actions"] });
      await queryClient.cancelQueries({ queryKey: ["agent-resolved"] });

      // Snapshot the current cache for rollback
      const previousActions = queryClient.getQueryData(["agent-actions"]);
      const previousResolved = queryClient.getQueryData([
        "agent-resolved",
        fromDate,
        toDate,
      ]);

      // Find the action being resolved from our normalized local state
      const resolvedItem = actions.find((a: AgentAction) => a.id === actionId);

      // Optimistically remove it from the pending actions cache
      queryClient.setQueryData(
        ["agent-actions"],
        (old: WrappedResponse<AgentAction> | undefined) => {
          if (!old) return old;
          // Handle both array and wrapped response
          if (Array.isArray(old)) {
            return old.filter((a: AgentAction) => a.id !== actionId);
          }
          // If wrapped, try to filter inside the data structure
          if (!Array.isArray(old) && "data" in old) {
            const list = Array.isArray(old.data)
              ? old.data
              : (old.data as { actions?: AgentAction[] })?.actions;
            if (Array.isArray(list)) {
              const filtered = list.filter(
                (a: AgentAction) => a.id !== actionId
              );
              if (Array.isArray(old.data)) return { ...old, data: filtered };
              return { ...old, data: { ...old.data, actions: filtered } };
            }
          }
          return old;
        }
      );

      // Optimistically add it to the resolved cache
      if (resolvedItem) {
        const resolvedCopy = {
          ...resolvedItem,
          status: "executed" as const,
          executed_at: new Date().toISOString(),
        };
        queryClient.setQueryData(
          ["agent-resolved", fromDate, toDate],
          (old: WrappedResponse<AgentAction> | undefined) => {
            if (!old) return [resolvedCopy];
            if (Array.isArray(old)) return [resolvedCopy, ...old];
            if (!Array.isArray(old) && "data" in old) {
              const list = Array.isArray(old.data)
                ? old.data
                : (old.data as { actions?: AgentAction[] })?.actions;
              if (Array.isArray(list)) {
                const updated = [resolvedCopy, ...list];
                if (Array.isArray(old.data)) return { ...old, data: updated };
                return { ...old, data: { ...old.data, actions: updated } };
              }
            }
            return [resolvedCopy];
          }
        );
      }

      return { previousActions, previousResolved };
    },
    onSuccess: () => {
      toast.success("Action marked as resolved");
      setIsResolveModalOpen(false);
      setActionToResolve(null);
      // Background refetch for consistency with server state
      queryClient.invalidateQueries({ queryKey: ["agent-actions"] });
      queryClient.invalidateQueries({ queryKey: ["agent-alerts"] });
      queryClient.invalidateQueries({ queryKey: ["agent-resolved"] });
      queryClient.invalidateQueries({ queryKey: ["admin-analytics"] });
      queryClient.invalidateQueries({ queryKey: ["worker-stats"] });
    },
    onError: (error, _variables, context) => {
      console.error("[AgentsPage] Resolve action failed:", error);
      toast.error("Failed to resolve action");
      // Rollback optimistic update on error
      if (context?.previousActions) {
        queryClient.setQueryData(["agent-actions"], context.previousActions);
      }
      if (context?.previousResolved) {
        queryClient.setQueryData(
          ["agent-resolved", fromDate, toDate],
          context.previousResolved
        );
      }
    },
  });

  /* ---------------- 4. STREAMING LOGIC ---------------- */

  useEffect(() => {
    if (!activeCycleId) return;

    const url = agentsApi.getStreamUrl(activeCycleId);
    const eventSource = new EventSource(url);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setThoughtEvents((prev) => [data, ...prev].slice(0, 10));

        if (data.stage === "complete") {
          eventSource.close();
          setActiveCycleId(null);
          toast.info("Analysis cycle completed.");
          queryClient.invalidateQueries({ queryKey: ["agent-actions"] });
          queryClient.invalidateQueries({ queryKey: ["agent-alerts"] });
        }
      } catch (e) {
        console.error("Failed to parse thought event", e);
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
      setActiveCycleId(null);
    };

    return () => eventSource.close();
  }, [activeCycleId, queryClient]);

  /* ---------------- 5. HANDLERS ---------------- */

  const handleTriggerRounds = () => {
    setIsTriggering(true);
    triggerMutation.mutate();
  };

  const openTrace = (action: AgentAction) => {
    if (action.decision_trace) {
      setSelectedTrace(action.decision_trace);
      setIsTraceModalOpen(true);
    } else {
      toast.info("No decision trace available for this action.");
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-[1600px] mx-auto min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl font-semibold text-neutral-900 flex items-center gap-3">
              Agent Command Center
            </h1>
            <p className="text-neutral-500 mt-2 max-w-2xl text-lg">
              Monitor real-time clinical intelligence, review decision traces,
              and configure agent behavior.
            </p>
          </div>

          <button
            onClick={handleTriggerRounds}
            disabled={isTriggering}
            className="px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 bg-[#1A237E] hover:bg-[#1A237E]/90 text-white disabled:opacity-70"
          >
            {isTriggering ? (
              <Loader2Icon className="animate-spin" size={18} />
            ) : (
              <PlayIcon weight="fill" size={18} />
            )}
            Start {timeOfDay} Rounds
          </button>
        </div>
      </div>

      {/* Stats Overview - Persistent */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in duration-700">
        <EnhancedStatCard
          title="Total Actions"
          value={actions?.length || 0}
          icon={<TargetIcon size={24} weight="duotone" />}
          subtext="Actions taken today"
          infoText="Total actions generated by the AI agent today"
          isLoading={loadingActions}
        />
        <EnhancedStatCard
          title="Critical Alerts"
          value={alerts?.filter((a) => a.severity === "critical").length || 0}
          icon={<AlertTriangleIcon size={24} weight="duotone" />}
          subtext="Requiring immediate review"
          infoText="Alerts classified as critical severity by the AI"
          isLoading={loadingAlerts}
        />
        <EnhancedStatCard
          title="Avg. Confidence"
          value={
            actions && actions.length > 0
              ? `${((actions.reduce((acc, a) => acc + (a.confidence_score || 0), 0) / actions.length) * 100).toFixed(0)}%`
              : "0%"
          }
          icon={<ActivityIcon size={24} weight="duotone" />}
          subtext="Model output certainty"
          infoText="Average confidence score across all AI decisions"
          isLoading={loadingActions}
        />
        <EnhancedStatCard
          title="Pending Queue"
          value={actions?.filter((a) => a.status === "pending").length || 0}
          icon={<HourglassIcon size={24} weight="duotone" />}
          subtext="Waiting for execution"
          infoText="Actions queued and awaiting manual resolution"
          isLoading={loadingActions}
        />
      </div>

      <div className="flex flex-col gap-8">
        {/* Local Tab Navigation */}
        <div className="flex p-1 bg-neutral-100 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab("live")}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === "live"
                ? "bg-white text-neutral-900 border border-gray-200"
                : "text-neutral-500 hover:text-neutral-700"
            }`}
          >
            Live Feed
          </button>
          <button
            onClick={() => setActiveTab("alerts")}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === "alerts"
                ? "bg-white text-neutral-900 border border-gray-200"
                : "text-neutral-500 hover:text-neutral-700"
            }`}
          >
            Critical Alerts
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === "history"
                ? "bg-white text-neutral-900 border border-gray-200"
                : "text-neutral-500 hover:text-neutral-700"
            }`}
          >
            Resolved History
          </button>
        </div>

        {/* --- TAB CONTENT: LIVE CONSOLE --- */}
        {activeTab === "live" && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: AI Reasoning */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-lg p-6 border border-neutral-200/60">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-base font-semibold text-neutral-900">
                      AI Reasoning
                    </h3>
                    {activeCycleId && (
                      <Loader2Icon
                        className="animate-spin text-indigo-400"
                        size={18}
                      />
                    )}
                  </div>

                  <div className="min-h-[160px] flex flex-col justify-center">
                    {activeCycleId ? (
                      <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 transition-all animate-in zoom-in-95">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider bg-white px-2 py-0.5 rounded border border-indigo-100">
                            {thoughtEvents[0]?.stage?.replace(/_/g, " ") ||
                              "Processing"}
                          </span>
                        </div>
                        <p className="text-sm text-indigo-900 font-medium italic leading-relaxed">
                          &quot;
                          {thoughtEvents[0]?.content ||
                            "Analyzing Telemetry Streams..."}
                          &quot;
                        </p>
                      </div>
                    ) : (
                      <div className="text-center py-6">
                        <div className="w-12 h-12 bg-neutral-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-neutral-100">
                          <ActivityIcon
                            size={24}
                            className="text-neutral-200"
                          />
                        </div>
                        <p className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider">
                          Awaiting Command
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Timeline */}
              <div className="lg:col-span-8">
                <div className="bg-white rounded-lg p-6 border border-neutral-200/60 flex flex-col min-h-[400px] lg:min-h-[600px]">
                  <div className="flex items-center justify-between mb-8">
                    <h2 className="text-base font-semibold text-neutral-900">
                      Live Feed
                    </h2>
                    <button
                      onClick={() =>
                        queryClient.invalidateQueries({
                          queryKey: ["agent-actions"],
                        })
                      }
                      className="p-2 hover:bg-neutral-50 rounded-lg transition-colors text-neutral-400 hover:text-neutral-900"
                    >
                      <RefreshCcwIcon size={20} weight="bold" />
                    </button>
                  </div>

                  <div className="flex-1 space-y-8 overflow-y-auto pl-4 pr-2 custom-scrollbar max-h-[800px]">
                    {/* Active Thinking Stream */}
                    {activeCycleId && (
                      <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100 mb-4 transition-all">
                        <div className="flex items-center gap-3 mb-2">
                          <Loader2Icon
                            className="animate-spin text-indigo-600"
                            size={18}
                            weight="bold"
                          />
                          <span className="text-xs font-semibold text-indigo-600 uppercase tracking-widest">
                            {thoughtEvents[0]?.stage?.replace(/_/g, " ") ||
                              "Initializing"}
                            ...
                          </span>
                        </div>
                        {thoughtEvents.length > 0 && (
                          <p className="text-[11px] text-indigo-800 font-medium italic leading-relaxed animate-in fade-in slide-in-from-bottom-2">
                            &quot;{thoughtEvents[0].content}&quot;
                          </p>
                        )}
                      </div>
                    )}

                    {loadingActions
                      ? Array.from({ length: 4 }).map((_, i) => (
                          <div key={i} className="flex gap-4">
                            <div className="w-10 h-10 rounded-full bg-neutral-50 animate-pulse shrink-0" />
                            <div className="flex-1 space-y-2">
                              <div className="h-4 w-24 bg-neutral-50 animate-pulse rounded" />
                              <div className="h-3 w-full bg-neutral-50 animate-pulse rounded" />
                            </div>
                          </div>
                        ))
                      : actions?.map((action) => (
                          <div
                            key={action.id}
                            className="relative pl-8 pb-8 last:pb-0 border-l border-neutral-200 last:border-0 group"
                          >
                            <div
                              className={`absolute -left-[11px] top-0 w-5 h-5 rounded-full border-4 border-white flex items-center justify-center ${
                                action.status === "executed"
                                  ? "bg-emerald-500"
                                  : "bg-neutral-200"
                              }`}
                            >
                              {action.status === "executed" ? (
                                <CheckCircleIcon
                                  size={12}
                                  weight="bold"
                                  className="text-white"
                                />
                              ) : (
                                <div className="w-1 h-1 rounded-full bg-neutral-500" />
                              )}
                            </div>

                            <div className="flex flex-col gap-2">
                              <div className="flex justify-between items-start">
                                <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-widest leading-none">
                                  {action.action_type.replace(/_/g, " ")}
                                </span>
                                <span className="text-[10px] font-medium text-neutral-400">
                                  {new Date(
                                    action.created_at
                                  ).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </div>
                              <p className="text-sm font-semibold text-neutral-900 leading-snug">
                                {action.ai_reasoning}
                              </p>

                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[9px] bg-neutral-50 text-neutral-600 px-2 py-0.5 rounded-md border border-neutral-100 font-semibold uppercase tracking-tighter">
                                  {action.patient_name || "Patient"}
                                </span>
                                {action.confidence_score !== null && (
                                  <span className="text-[10px] font-black text-neutral-400">
                                    {(action.confidence_score * 100).toFixed(0)}
                                    % Conf.
                                  </span>
                                )}
                              </div>

                              <div className="flex gap-2 mt-2">
                                {action.decision_trace && (
                                  <button
                                    onClick={() => openTrace(action)}
                                    className="text-[10px] font-semibold text-neutral-500 hover:text-indigo-600 flex items-center gap-1 bg-neutral-50 hover:bg-indigo-50 px-2 py-1 rounded-lg transition-colors"
                                  >
                                    <GitBranchIcon weight="bold" /> Trace
                                  </button>
                                )}

                                {action.status === "pending" && (
                                  <button
                                    onClick={() => {
                                      setActionToResolve(action.id);
                                      setIsResolveModalOpen(true);
                                    }}
                                    className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 transition-colors bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-100 uppercase tracking-wider"
                                  >
                                    Resolve
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- TAB CONTENT: CRITICAL ALERTS --- */}
        {activeTab === "alerts" && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="bg-white rounded-lg border border-neutral-200/60 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-neutral-50/50 border-b border-neutral-100">
                    <tr>
                      <th className="px-6 py-4 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider w-32">
                        Severity
                      </th>
                      <th className="px-6 py-4 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                        Clinical Context
                      </th>
                      <th className="px-6 py-4 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider w-32">
                        Patient ID
                      </th>
                      <th className="px-6 py-4 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider w-32 text-right">
                        Detected
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {loadingAlerts ? (
                      Array.from({ length: 8 }).map((_, i) => (
                        <tr key={i} className="animate-pulse">
                          <td className="px-8 py-8">
                            <div className="h-8 w-24 bg-neutral-100 rounded-xl" />
                          </td>
                          <td className="px-8 py-8">
                            <div className="h-6 w-96 bg-neutral-100 rounded-lg mb-2" />
                            <div className="h-4 w-[500px] bg-neutral-100 rounded" />
                          </td>
                          <td className="px-8 py-8">
                            <div className="h-6 w-40 bg-neutral-100 rounded-lg" />
                          </td>
                          <td className="px-8 py-8 text-right">
                            <div className="h-4 w-16 bg-neutral-100 rounded-lg ml-auto" />
                          </td>
                        </tr>
                      ))
                    ) : alerts && alerts.length > 0 ? (
                      alerts.map((alert) => (
                        <tr
                          key={alert.id}
                          className="hover:bg-neutral-50/50 transition-all group"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-3 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider border ${
                                alert.severity === "critical"
                                  ? "bg-red-50 text-red-600 border-red-200"
                                  : alert.severity === "high"
                                    ? "bg-amber-50 text-amber-600 border-amber-200"
                                    : "bg-blue-50 text-blue-600 border-blue-200"
                              }`}
                            >
                              <AlertTriangleIcon
                                className="mr-2"
                                weight="fill"
                                size={14}
                              />
                              {alert.severity}
                            </span>
                          </td>
                          <td className="px-6 py-4 min-w-[400px]">
                            <h3 className="text-sm font-medium text-neutral-900 group-hover:text-indigo-600 transition-colors">
                              {alert.title}
                            </h3>
                            <p className="text-sm text-neutral-500 mt-1 font-normal leading-relaxed max-w-xl">
                              {alert.description}
                            </p>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <p className="text-xs font-mono text-neutral-600">
                              {alert.patient_id.substring(0, 8)}...
                            </p>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="inline-flex flex-col items-end">
                              <span className="text-sm font-medium text-neutral-800">
                                {new Date(alert.created_at).toLocaleTimeString(
                                  [],
                                  { hour: "2-digit", minute: "2-digit" }
                                )}
                              </span>
                              <span className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mt-1">
                                Detected Today
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-10 py-40 text-center">
                          <div className="flex flex-col items-center">
                            <div className="w-24 h-24 bg-neutral-50 rounded-full flex items-center justify-center mb-6 border border-neutral-100">
                              <ShieldCheckIcon
                                size={48}
                                className="text-emerald-400"
                                weight="duotone"
                              />
                            </div>
                            <h3 className="text-2xl font-semibold text-neutral-900">
                              Patient Stability Confirmed
                            </h3>
                            <p className="text-neutral-400 text-lg mt-2 max-w-md mx-auto">
                              All clinical metrics are currently within nominal
                              range for the assigned cohort.
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* --- TAB CONTENT: HISTORY --- */}
        {activeTab === "history" && (
          <div className="bg-white rounded-lg border border-neutral-200/60 overflow-hidden">
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between flex-wrap gap-4">
              <h2 className="text-xl font-semibold text-neutral-900">
                Resolved Actions Archive
              </h2>
              <div className="flex items-center gap-3">
                <div className="flex items-center bg-neutral-50 rounded-xl px-3 py-1.5 border border-neutral-200">
                  <span className="text-[10px] font-semibold text-neutral-400 uppercase mr-2">
                    From
                  </span>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="bg-transparent border-none text-xs font-semibold text-neutral-600 outline-none"
                  />
                </div>
                <div className="flex items-center bg-neutral-50 rounded-xl px-3 py-1.5 border border-neutral-200">
                  <span className="text-[10px] font-semibold text-neutral-400 uppercase mr-2">
                    To
                  </span>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="bg-transparent border-none text-xs font-semibold text-neutral-600 outline-none"
                  />
                </div>
                {(fromDate || toDate) && (
                  <button
                    onClick={() => {
                      setFromDate("");
                      setToDate("");
                    }}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 px-2"
                  >
                    Clear
                  </button>
                )}
                <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors">
                  Export CSV
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-neutral-50/50 border-b border-neutral-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                      Action Type
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                      Patient
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                      Reasoning
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {loadingResolved ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="p-12 text-center text-neutral-400"
                      >
                        Loading history...
                      </td>
                    </tr>
                  ) : resolvedActions.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="p-12 text-center text-neutral-400"
                      >
                        No resolved actions found.
                      </td>
                    </tr>
                  ) : (
                    resolvedActions.map((action: AgentAction) => (
                      <tr
                        key={action.id}
                        className="hover:bg-neutral-50/50 transition-colors group"
                      >
                        <td className="px-6 py-4 text-sm text-neutral-600 font-medium whitespace-nowrap">
                          {new Date(
                            action.executed_at || action.created_at
                          ).toLocaleDateString()}
                          <span className="text-neutral-400 text-xs ml-2">
                            {new Date(
                              action.executed_at || action.created_at
                            ).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-neutral-800">
                          <div className="flex items-center gap-2">
                            {action.action_type.replace(/_/g, " ")}
                            {action.decision_trace && (
                              <button
                                onClick={() => openTrace(action)}
                                className="text-neutral-300 hover:text-indigo-600"
                              >
                                <GitBranchIcon weight="bold" />
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-neutral-600">
                          {action.patient_name ||
                            action.patient_uid?.substring(0, 8) ||
                            "-"}
                        </td>
                        <td
                          className="px-6 py-4 text-sm text-neutral-500 max-w-xs truncate"
                          title={action.ai_reasoning || ""}
                        >
                          {action.ai_reasoning}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
                            <CheckCircleIcon weight="fill" /> Resolved
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Trace Modal */}
      <DecisionTraceModal
        isOpen={isTraceModalOpen}
        onClose={() => setIsTraceModalOpen(false)}
        trace={selectedTrace}
        agentName="AI Agent"
      />

      <ResolveActionModal
        isOpen={isResolveModalOpen}
        onClose={() => {
          setIsResolveModalOpen(false);
          setActionToResolve(null);
        }}
        onConfirm={(reason) => {
          if (actionToResolve) {
            resolveActionMutation.mutate({ actionId: actionToResolve, reason });
          }
        }}
        isLoading={resolveActionMutation.isPending}
      />
    </div>
  );
}
