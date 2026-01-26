"use client";

import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { appointmentsApi } from "@/app/lib/api/appointments";
import { User, Search, Filter, Loader2, ChevronRight } from "lucide-react";

export default function AdminAppointmentsPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: appointments, isLoading } = useQuery({
    queryKey: ["appointments", "admin", "all"],
    queryFn: () => appointmentsApi.list(),
  });

  // Updated Grouping logic with search filtering
  const workersGroups = useMemo(() => {
    if (!appointments) return {};

    // First, filter the appointments based on the searchTerm
    const filtered = appointments.filter((app) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        app.patient_name.toLowerCase().includes(searchLower) ||
        app.patient_id.toLowerCase().includes(searchLower)
      );
    });

    // Then, group the filtered results by worker
    return filtered.reduce(
      (acc, app) => {
        const key = app.worker_name || "Unassigned";
        if (!acc[key]) acc[key] = [];
        acc[key].push(app);
        return acc;
      },
      {} as Record<string, typeof appointments>
    );
  }, [appointments, searchTerm]); // Added searchTerm as a dependency

  if (isLoading)
    return (
      <div className="p-20 flex justify-center">
        <Loader2 className="animate-spin text-blue-900" />
      </div>
    );

  return (
    <div className="p-8 space-y-8 bg-gray-50/50 min-h-screen">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Organization Schedule
          </h1>
          <p className="text-gray-500">
            Overseeing {appointments?.length || 0} total active appointments
          </p>
        </div>

        <div className="flex gap-3">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search patients..."
              value={searchTerm} // Controlled input
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none w-64 text-sm"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="p-2 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50">
            <Filter size={20} />
          </button>
        </div>
      </header>

      <div className="space-y-8">
        {Object.keys(workersGroups).length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed text-gray-400">
            No appointments found matching your search.
          </div>
        ) : (
          Object.entries(workersGroups).map(([workerName, apps]) => (
            <div
              key={workerName}
              className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden"
            >
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg shadow-sm text-blue-600">
                    <User size={18} />
                  </div>
                  <h2 className="font-bold text-gray-800">{workerName}</h2>
                  <span className="text-xs font-medium text-gray-400 bg-gray-200 px-2 py-0.5 rounded-full">
                    {apps.length}
                  </span>
                </div>
                <button className="text-blue-600 text-sm font-bold flex items-center hover:underline">
                  View Full Logs <ChevronRight size={14} />
                </button>
              </div>

              <div className="divide-y divide-gray-50">
                {apps.map((app) => (
                  <div
                    key={app.id}
                    className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-sm font-bold text-gray-900 w-32">
                        {new Date(app.appointment_date).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                      <div>
                        <div className="font-bold text-gray-800">
                          {app.patient_name}
                        </div>
                        <div className="text-xs text-gray-400 uppercase tracking-tighter">
                          UID: {app.patient_id}
                        </div>
                      </div>
                    </div>
                    <div
                      className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${
                        app.status === "scheduled"
                          ? "bg-blue-50 text-blue-600"
                          : app.status === "completed"
                            ? "bg-green-50 text-green-600"
                            : "bg-red-50 text-red-600"
                      }`}
                    >
                      {app.status}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
