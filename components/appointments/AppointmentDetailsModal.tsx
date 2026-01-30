"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  X,
  User,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Loader2,
  FileEdit,
  ArrowLeft,
  Save,
} from "lucide-react";
import {
  appointmentsApi,
  CreateAppointmentDTO,
} from "@/app/lib/api/appointments";
import { workersApi, Worker, WorkersListResponse } from "@/app/lib/api/workers";

interface AppointmentDetailsModalProps {
  appointmentId: string | null;
  onClose: () => void;
}

export default function AppointmentDetailsModal({
  appointmentId,
  onClose,
}: AppointmentDetailsModalProps) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  // Initialize with empty object; we will populate this only when "Edit" is clicked
  const [formData, setFormData] = useState<Partial<CreateAppointmentDTO>>({});

  /* ---------------- 1. DATA FETCHING ---------------- */

  // appointmentsApi.getById() already returns the unwrapped Appointment object
  const { data: appointment, isLoading } = useQuery({
    queryKey: ["appointment", appointmentId],
    queryFn: () => appointmentsApi.getById(appointmentId!),
    enabled: !!appointmentId,
  });

  const { data: workersRes } = useQuery({
    queryKey: ["workers", "list-simple"],
    queryFn: () => workersApi.listWorkers(),
    enabled: isEditing,
  });

  // Safely extract workers array from the API response envelope
  const workersList: Worker[] =
    (workersRes as WorkersListResponse)?.data?.workers || [];

  /* ---------------- 2. HANDLERS ---------------- */

  // This replaces the useEffect. We set the state only when the user intends to edit.
  const handleEnableEditing = () => {
    if (appointment) {
      setFormData({
        provider_id: appointment.worker_id,
        scheduled_time: appointment.scheduled_time
          ? new Date(appointment.scheduled_time).toISOString().slice(0, 16)
          : "",
        appointment_type: appointment.reason || "",
        visit_mode: appointment.visit_mode || "in_person",
        notes: appointment.notes || "",
      });
      setIsEditing(true);
    }
  };

  /* ---------------- 3. MUTATIONS ---------------- */

  const mutationOptions = {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      queryClient.invalidateQueries({
        queryKey: ["appointment", appointmentId],
      });
      setIsEditing(false);
      // Only close the whole modal if we weren't in edit mode (i.e., a status button was clicked)
      if (!isEditing) onClose();
    },
  };

  const updateMutation = useMutation({
    mutationFn: (data: Partial<CreateAppointmentDTO>) =>
      appointmentsApi.update(appointmentId!, data),
    ...mutationOptions,
  });

  const completeMutation = useMutation({
    mutationFn: () => appointmentsApi.markCompleted(appointmentId!),
    ...mutationOptions,
  });

  const noShowMutation = useMutation({
    mutationFn: () => appointmentsApi.markNoShow(appointmentId!),
    ...mutationOptions,
  });

  const cancelMutation = useMutation({
    mutationFn: () => appointmentsApi.cancel(appointmentId!),
    ...mutationOptions,
  });

  if (!appointmentId) return null;

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({
      ...formData,
      scheduled_time: formData.scheduled_time
        ? new Date(formData.scheduled_time).toISOString()
        : undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-white rounded-4xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-3">
            {isEditing && (
              <button
                onClick={() => setIsEditing(false)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <ArrowLeft size={20} className="text-gray-600" />
              </button>
            )}
            <div>
              <h2 className="text-xl font-black text-[#1A237E]">
                {isEditing ? "Edit Appointment" : "Appointment Details"}
              </h2>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                ID: {appointmentId.split("-")[0]}...
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors"
          >
            <X size={24} className="text-gray-400" />
          </button>
        </div>

        {isLoading ? (
          <div className="p-20 flex flex-col items-center justify-center">
            <Loader2 className="animate-spin text-blue-600" size={32} />
          </div>
        ) : appointment ? (
          <div className="p-8">
            {isEditing ? (
              /* EDIT MODE FORM */
              <form onSubmit={handleUpdateSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase">
                    Provider
                  </label>
                  <select
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.provider_id || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, provider_id: e.target.value })
                    }
                  >
                    <option value="" disabled>
                      Select a provider
                    </option>
                    {workersList.map((w: Worker) => (
                      <option key={w.id} value={w.id}>
                        {w.first_name} {w.last_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase">
                    Scheduled Time
                  </label>
                  <input
                    type="datetime-local"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.scheduled_time || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        scheduled_time: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase">
                      Visit Mode
                    </label>
                    <select
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                      value={formData.visit_mode || "in_person"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          visit_mode: e.target.value as
                            | "in_person"
                            | "telehealth",
                        })
                      }
                    >
                      <option value="in_person">In Person</option>
                      <option value="telehealth">Telehealth</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase">
                      Type
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Checkup"
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                      value={formData.appointment_type || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          appointment_type: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="pt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-3 font-bold text-gray-500 bg-gray-100 rounded-2xl hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updateMutation.isPending}
                    className="flex-1 py-3 bg-[#1A237E] text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-[#283593] transition-all"
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="animate-spin" size={18} />
                    ) : (
                      <Save size={18} />
                    )}
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              /* VIEW MODE DISPLAY */
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase flex items-center gap-1">
                      <User size={12} /> Patient
                    </label>
                    <p className="font-bold text-gray-900">
                      {appointment.patient_name}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase flex items-center gap-1">
                      <CheckCircle2 size={12} /> Status
                    </label>
                    <span
                      className={`text-[10px] font-black px-3 py-1 rounded-full border uppercase ${
                        appointment.status === "scheduled"
                          ? "bg-blue-50 text-blue-600 border-blue-100"
                          : "bg-green-50 text-green-600 border-green-100"
                      }`}
                    >
                      {appointment.status}
                    </span>
                  </div>
                </div>

                {/* Date/Time Display */}
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase">
                      Date
                    </label>
                    <p className="font-bold text-gray-900">
                      {new Date(
                        appointment.scheduled_time || ""
                      ).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase">
                      Time
                    </label>
                    <p className="font-bold text-gray-900">
                      {new Date(
                        appointment.scheduled_time || ""
                      ).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>

                <div className="pt-4 space-y-3">
                  {/* Status Change Buttons */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => completeMutation.mutate()}
                      disabled={
                        completeMutation.isPending ||
                        appointment.status === "completed"
                      }
                      className="flex items-center justify-center gap-2 py-3 bg-green-600 text-white font-bold rounded-2xl hover:bg-green-700 transition-all disabled:opacity-50"
                    >
                      <CheckCircle2 size={18} /> Complete
                    </button>
                    <button
                      onClick={() => noShowMutation.mutate()}
                      disabled={
                        noShowMutation.isPending ||
                        appointment.status !== "scheduled"
                      }
                      className="flex items-center justify-center gap-2 py-3 bg-orange-500 text-white font-bold rounded-2xl hover:bg-orange-600 transition-all disabled:opacity-50"
                    >
                      <AlertCircle size={18} /> No Show
                    </button>
                  </div>

                  {/* Edit/Cancel Buttons */}
                  <div className="flex flex-col md:flex-row gap-3">
                    <button
                      onClick={handleEnableEditing}
                      className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-all"
                    >
                      <FileEdit size={18} /> Edit Details
                    </button>
                    <button
                      onClick={() => {
                        if (confirm("Cancel this appointment?"))
                          cancelMutation.mutate();
                      }}
                      disabled={cancelMutation.isPending}
                      className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-50 text-red-600 font-bold rounded-2xl hover:bg-red-100 transition-all"
                    >
                      <Trash2 size={18} /> Cancel Visit
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-10 text-center text-gray-500">
            Failed to load details.
          </div>
        )}
      </div>
    </div>
  );
}
