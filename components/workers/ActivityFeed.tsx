"use client";
import React, { useEffect, useState } from "react";
import { CheckCircle2, RefreshCw, ChevronRight } from "lucide-react";
import { agentsApi, AgentAction } from "@/app/lib/api/agents";
import { patientsApi } from "@/app/lib/api/patients";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

export default function ActivityFeed() {
  const [activities, setActivities] = useState<AgentAction[]>([]);
  const [patientMap, setPatientMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // 1. Fetch Top 10 Agent Actions and Patients in parallel
        const [actionsData, patientsResponse] = await Promise.all([
          agentsApi.getActions({ limit: 10 }),
          patientsApi.listPatients(0, 100), // Fetching up to 100 patients for the mapping
        ]);

        // 2. Create a mapping of { patient_id: "First Last" }
        const mapping: Record<string, string> = {};
        patientsResponse.data.patients.forEach((p) => {
          mapping[p.id] = `${p.first_name} ${p.last_name}`;
        });

        setPatientMap(mapping);
        setActivities(actionsData);
      } catch (error) {
        console.error("Failed to sync activity feed:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="bg-white border border-[#F3F4F6] rounded-3xl p-8 flex flex-col items-center justify-center min-h-75">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mb-4" />
        <p className="text-sm text-gray-500 font-medium">Loading activity...</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#F3F4F6] rounded-3xl p-8 shadow-sm">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-xl font-bold text-[#111827]">
          Recent Agents Activity
        </h3>
      </div>

      <div className="space-y-8">
        {activities.length > 0 ? (
          activities.map((item) => (
            <div key={item.id} className="flex gap-4 group">
              <div className="mt-1">
                <div
                  className={`p-1 rounded-full ${item.status === "failed" ? "bg-red-50" : "bg-[#ECFDF5]"}`}
                >
                  <CheckCircle2
                    size={18}
                    className={
                      item.status === "failed"
                        ? "text-red-500"
                        : "text-[#10B981]"
                    }
                  />
                </div>
              </div>
              <div className="flex-1">
                <p className="font-bold text-[#111827]">
                  {/* Mapping patient_id to Name, with fallback */}
                  {patientMap[item.patient_id] || "Unknown Patient"}
                </p>
                <p className="text-sm text-[#4B5563] mt-1 line-clamp-2">
                  <span className="capitalize font-medium text-blue-600">
                    {item.action_type.replace(/_/g, " ")}:
                  </span>{" "}
                  {item.ai_reasoning}
                </p>
                <p className="text-xs text-[#9CA3AF] mt-1 font-medium">
                  {formatDistanceToNow(new Date(item.created_at), {
                    addSuffix: true,
                  })}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="py-10 text-center">
            <p className="text-gray-400 text-sm">No agent activities found.</p>
          </div>
        )}
      </div>

      {activities.length >= 10 && (
        <Link
          href="/dashboard/activities"
          className="w-full mt-8 pt-6 border-t border-gray-100 flex items-center justify-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 transition-all hover:gap-3"
        >
          View More Activities
          <ChevronRight size={16} />
        </Link>
      )}
    </div>
  );
}
