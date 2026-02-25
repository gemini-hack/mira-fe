"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, RefreshCw, ArrowLeft, Filter } from "lucide-react";
import { agentsApi, AgentAction } from "@/app/lib/api/agents";
import { patientsApi } from "@/app/lib/api/patients";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<AgentAction[]>([]);
  const [patientMap, setPatientMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAllData() {
      try {
        // Fetch a larger limit for the full page (e.g., 50)
        const [actionsData, patientsResponse] = await Promise.all([
          agentsApi.getActions({ limit: 50 }),
          patientsApi.listPatients(0, 100),
        ]);

        const mapping: Record<string, string> = {};
        patientsResponse.data.patients.forEach((p) => {
          mapping[p.id] = `${p.first_name} ${p.last_name}`;
        });

        setPatientMap(mapping);
        setActivities(actionsData);
      } catch (error) {
        console.error("Failed to load activities:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchAllData();
  }, []);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          <Link
            href="/workers"
            className="flex items-center gap-2 text-[12px] font-medium text-gray-400 hover:text-blue-600 transition-colors mb-2"
          >
            <ArrowLeft size={14} />
            Back to Dashboard
          </Link>
          <h1 className="text-[28px] font-semibold text-black tracking-tight">
            Agent Activity Log
          </h1>
          <p className="text-gray-400 text-[13px] font-medium font-sans">
            Full history of actions taken by AI agents across your organization.
          </p>
        </div>

        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
          <Filter size={16} />
          Filter Logs
        </button>
      </div>

      {/* Content Area */}
      <div className="bg-white border border-gray-200 rounded-[2.5rem] p-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <RefreshCw className="w-10 h-10 animate-spin text-blue-600 mb-4" />
            <p className="text-gray-500 animate-pulse">
              Loading full activity history...
            </p>
          </div>
        ) : activities.length > 0 ? (
          <div className="divide-y divide-gray-50">
            {activities.map((item) => (
              <div
                key={item.id}
                className="py-6 first:pt-0 last:pb-0 flex gap-6 items-start group"
              >
                <div
                  className={`mt-1 p-2 rounded-2xl shrink-0 ${
                    item.status === "failed"
                      ? "bg-red-50 text-red-500"
                      : "bg-emerald-50 text-emerald-600"
                  }`}
                >
                  <CheckCircle2 size={24} />
                </div>

                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-semibold text-lg text-[#111827]">
                      {patientMap[item.patient_id] ||
                        `Patient ID: ${item.patient_id.slice(0, 8)}`}
                    </h4>
                    <span
                      className={`text-[10px] font-medium uppercase tracking-widest px-2.5 py-1 rounded-lg ${
                        item.status === "executed"
                          ? "bg-blue-50 text-blue-600"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <p className="text-[#4B5563] leading-relaxed">
                    <span className="capitalize font-semibold text-blue-600">
                      {item.action_type.replace(/_/g, " ")}
                    </span>
                    <span className="mx-2 text-gray-300">|</span>
                    {item.ai_reasoning}
                  </p>

                  <div className="flex items-center gap-4 mt-3">
                    <p className="text-xs text-[#9CA3AF] font-medium uppercase tracking-wider">
                      {formatDistanceToNow(new Date(item.created_at), {
                        addSuffix: true,
                      })}
                    </p>
                    {item.confidence_score && (
                      <div className="flex items-center gap-1.5">
                        <div className="w-1 h-1 rounded-full bg-gray-300" />
                        <p className="text-xs text-gray-400 font-medium">
                          Confidence:{" "}
                          <span className="text-gray-600">
                            {(item.confidence_score * 100).toFixed(0)}%
                          </span>
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <p className="text-gray-400 font-medium">
              No activity records found.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
