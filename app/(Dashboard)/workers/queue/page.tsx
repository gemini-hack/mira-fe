"use client";

import React, { useEffect, useState, useCallback } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import {
  ChevronRight,
  Activity,
  RefreshCw,
  Search,
  Filter,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  caseloadApi,
  Patient,
  PatientCondition,
  PatientStatus,
} from "@/app/lib/api/caseload";

/**
 * We create an extended type to handle cases where the API
 * might return 'id' instead of 'uid' without using 'any'.
 */
type PatientWithId = Patient & { id?: string };

function QueuePage() {
  const [patients, setPatients] = useState<PatientWithId[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<PatientStatus | "">("");
  const [selectedCondition, setSelectedCondition] = useState<
    PatientCondition | ""
  >("");

  // State to trigger the actual fetch
  const [triggerFetch, setTriggerFetch] = useState(0);

  const fetchCaseload = useCallback(async () => {
    try {
      setLoading(true);
      const response = await caseloadApi.getMyCaseload({
        limit: 50,
        search: search || undefined,
        status: selectedStatus || undefined,
        condition: selectedCondition || undefined,
      });

      let finalData: PatientWithId[] = [];

      // Safety check for API response structure
      if (Array.isArray(response)) {
        finalData = response;
      } else if (response && typeof response === "object") {
        // Use a typed Record instead of 'any' to inspect the object
        const data = response as Record<string, PatientWithId[]>;
        finalData = data.patients || data.data || [];
      }

      setPatients(finalData);
    } catch (error) {
      console.error("Failed to fetch caseload:", error);
      setPatients([]);
    } finally {
      setLoading(false);
    }
  }, [search, selectedStatus, selectedCondition]);

  useEffect(() => {
    fetchCaseload();
  }, [fetchCaseload, triggerFetch]);

  const handleApplyFilters = () => setTriggerFetch((prev) => prev + 1);

  const handleClearFilters = () => {
    setSearch("");
    setSelectedStatus("");
    setSelectedCondition("");
    setTriggerFetch((prev) => prev + 1);
  };

  return (
    <div className="p-6 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex justify-between items-start mb-10">
        <div>
          <h1 className="text-4xl font-bold text-[#0f172a] tracking-tight">
            Daily Priorities
          </h1>
          <p className="text-slate-500 mt-2 font-medium">
            Monitoring{" "}
            <span className="text-indigo-600 font-bold">
              {patients.length} patients
            </span>
          </p>
        </div>
        <div className="flex gap-3">
          <div className="px-4 py-2 border border-slate-200 rounded-xl text-center min-w-25">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Active AI
            </p>
            <div className="flex items-center justify-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
              <span className="text-xl font-bold text-slate-800">
                {patients.filter((p) => p.status === "active").length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Control Bar */}
      <div className="bg-white border border-slate-100 rounded-3xl p-4 mb-8 shadow-sm flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-50">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search name or UID..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="bg-slate-50 border-none rounded-xl py-2 px-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          value={selectedCondition}
          onChange={(e) =>
            setSelectedCondition(e.target.value as PatientCondition)
          }
        >
          <option value="">All Conditions</option>
          <option value="diabetes">Diabetes</option>
          <option value="hypertension">Hypertension</option>
          <option value="hiv">HIV</option>
          <option value="asthma">Asthma</option>
        </select>

        <select
          className="bg-slate-50 border-none rounded-xl py-2 px-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value as PatientStatus)}
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="active_defaulter">Defaulter</option>
          <option value="iit">IIT</option>
          <option value="dead">Deceased</option>
        </select>

        <div className="flex gap-2">
          <button
            onClick={handleApplyFilters}
            className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            Apply
          </button>
          {(search || selectedStatus || selectedCondition) && (
            <button
              onClick={handleClearFilters}
              className="p-2 bg-slate-100 text-slate-500 rounded-xl hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* List Section */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw className="w-10 h-10 animate-spin text-indigo-600 mb-4" />
            <p className="text-slate-400">Updating caseload...</p>
          </div>
        ) : patients.length > 0 ? (
          patients.map((patient) => {
            // Determine the stable ID for the key and link
            const stableId = patient.uid || patient.id;

            return (
              <Link
                key={stableId}
                href={`/workers/queue/${stableId}`}
                className="group block"
              >
                <div
                  className={`relative flex items-center bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all border-l-[6px] ${
                    patient.status === "active_defaulter"
                      ? "border-l-red-500"
                      : "border-l-indigo-500"
                  }`}
                >
                  <div className="w-64">
                    <h3 className="text-xl font-bold text-slate-800">
                      {patient.first_name} {patient.last_name}
                    </h3>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight flex items-center gap-1">
                        <Activity className="w-3 h-3 text-indigo-400" />
                        {patient.primary_condition.replace("_", " ")}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                          patient.status === "active"
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-amber-50 text-amber-600"
                        }`}
                      >
                        {patient.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 mx-6">
                    <div className="flex items-center gap-4 bg-indigo-50/50 border border-indigo-100/50 rounded-2xl p-4">
                      <Activity className="w-5 h-5 text-indigo-600 animate-pulse" />
                      <div>
                        <p className="text-[10px] font-black text-indigo-900 uppercase tracking-widest">
                          Last Interaction
                        </p>
                        <p className="text-sm text-indigo-700 font-medium">
                          {patient.last_interaction
                            ? new Date(
                                patient.last_interaction
                              ).toLocaleDateString()
                            : "No recent AI outreach"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-8 pr-2">
                    <div className="p-3 bg-slate-50 rounded-2xl text-slate-300 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                      <ChevronRight className="w-6 h-6" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })
        ) : (
          <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
            <p className="text-slate-400 font-medium">
              No patients found matching those filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProtectedQueuePage() {
  return (
    <ProtectedRoute>
      <QueuePage />
    </ProtectedRoute>
  );
}
