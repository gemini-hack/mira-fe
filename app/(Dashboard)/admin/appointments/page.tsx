"use client";

import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  appointmentsApi,
  Appointment,
  PaginatedResponse,
} from "@/app/lib/api/appointments";
import {
  User,
  Search,
  Filter,
  Loader2,
  Plus,
  Calendar as CalendarIcon,
} from "lucide-react";

// Components
import CreateAppointmentModal from "@/components/appointments/CreateAppointmentModal";
import AppointmentDetailsModal from "@/components/appointments/AppointmentDetailsModal";

export default function AdminAppointmentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<
    string | null
  >(null);

  const { data: appointmentsResponse, isLoading } = useQuery<
    PaginatedResponse<Appointment>
  >({
    queryKey: ["appointments", "admin", "all"],
    queryFn: () => appointmentsApi.list(),
  });

  /* ---------------- 1. DATA PROCESSING ---------------- */

  const workersGroups = useMemo(() => {
    const appointmentsList = appointmentsResponse?.items;

    if (!appointmentsList || !Array.isArray(appointmentsList)) return {};

    const filtered = appointmentsList.filter((app: Appointment) => {
      const searchLower = searchTerm.toLowerCase();
      const patientName = app.patient_name?.toLowerCase() || "unknown patient";
      const patientId = app.patient_id?.toLowerCase() || "";

      return (
        patientName.includes(searchLower) || patientId.includes(searchLower)
      );
    });

    return filtered.reduce(
      (acc: Record<string, Appointment[]>, app: Appointment) => {
        const key = app.worker_name || "Primary Provider";
        if (!acc[key]) acc[key] = [];
        acc[key].push(app);
        return acc;
      },
      {}
    );
  }, [appointmentsResponse, searchTerm]);

  /* ---------------- 2. RENDER ---------------- */

  if (isLoading)
    return (
      <div className="p-20 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="animate-spin text-[#1A237E]" size={40} />
        <p className="text-gray-500 font-medium italic">
          Fetching organization schedule...
        </p>
      </div>
    );

  return (
    <div className="p-8 space-y-8 bg-gray-50/50 min-h-screen">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#1A237E] tracking-tight">
            Organization Schedule
          </h1>
          <p className="text-gray-500 font-medium">
            Overseeing {appointmentsResponse?.total || 0} total active
            appointments
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search patients..."
              value={searchTerm}
              className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none w-72 text-sm shadow-sm transition-all"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <button className="p-2.5 bg-white border border-gray-200 rounded-2xl text-gray-600 hover:bg-gray-50 transition-colors shadow-sm">
            <Filter size={20} />
          </button>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#1A237E] text-white font-bold rounded-2xl hover:bg-[#283593] transition-all shadow-md active:scale-95"
          >
            <Plus size={20} />
            <span>Create Appointment</span>
          </button>
        </div>
      </header>

      <div className="space-y-8">
        {Object.keys(workersGroups).length === 0 ? (
          <div className="text-center py-20 bg-white rounded-4xl border-2 border-dashed border-gray-100 flex flex-col items-center justify-center">
            <CalendarIcon className="text-gray-200 mb-4" size={64} />
            <p className="text-gray-400 font-bold uppercase text-xs tracking-widest">
              No results found
            </p>
          </div>
        ) : (
          Object.entries(workersGroups).map(([workerName, apps]) => (
            <div
              key={workerName}
              className="bg-white rounded-4xl border border-gray-100 shadow-sm overflow-hidden"
            >
              <div className="px-8 py-5 bg-gray-50/50 border-b border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-white rounded-xl shadow-sm text-blue-700 border border-blue-50">
                    <User size={20} />
                  </div>
                  <div>
                    <h2 className="font-black text-[#1A237E]">{workerName}</h2>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">
                      Assigned Provider
                    </p>
                  </div>
                  <span className="ml-2 text-xs font-black text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                    {apps.length}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-gray-50">
                {apps.map((app) => (
                  <div
                    key={app.id}
                    onClick={() => setSelectedAppointmentId(app.id)}
                    className="px-8 py-5 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-all group"
                  >
                    <div className="flex items-center gap-8">
                      <div className="text-sm font-black text-[#1A237E] w-24">
                        {new Date(
                          app.scheduled_time || app.appointment_date || ""
                        ).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 text-lg group-hover:text-blue-700 transition-colors">
                          {app.patient_name || "Unknown Patient"}
                        </div>
                        <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest">
                          UID: {app.patient_id?.split("-")[0]}...
                        </div>
                      </div>
                    </div>
                    <div
                      className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase border transition-colors ${
                        app.status === "scheduled"
                          ? "bg-blue-50 text-blue-600 border-blue-100"
                          : app.status === "completed"
                            ? "bg-green-50 text-green-600 border-green-100"
                            : "bg-red-50 text-red-600 border-red-100"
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

      {/* CREATE MODAL */}
      <CreateAppointmentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      {/* DETAILS & ACTION MODAL */}
      <AppointmentDetailsModal
        appointmentId={selectedAppointmentId}
        onClose={() => setSelectedAppointmentId(null)}
      />
    </div>
  );
}
