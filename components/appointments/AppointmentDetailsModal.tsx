"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  XIcon,
  UserIcon,
  CheckCircleIcon,
  WarningCircleIcon as AlertCircle,
  TrashIcon,
  CircleNotchIcon as Loader2,
  PencilSimpleLineIcon as FileEdit,
  CaretLeftIcon as ArrowLeft,
  FloppyDiskIcon as Save,
} from "@phosphor-icons/react";
import {
  appointmentsApi,
  CreateAppointmentDTO,
} from "@/app/lib/api/appointments";
import { workersApi, Worker, WorkersListResponse } from "@/app/lib/api/workers";
import { Select } from "@/components/ui/select";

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
      <div className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-3">
            {isEditing && (
              <button
                onClick={() => setIsEditing(false)}
                className="p-1.5 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-gray-200 text-gray-500"
              >
                <ArrowLeft size={18} weight="bold" />
              </button>
            )}
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {isEditing ? "Edit Appointment" : "Appointment Details"}
              </h2>
              <p className="text-[11px] text-gray-400 font-medium font-mono mt-0.5">
                ID: {appointmentId.split("-")[0]}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-gray-200 text-gray-400 hover:text-gray-600"
          >
            <XIcon size={20} weight="bold" />
          </button>
        </div>

        {isLoading ? (
          <div className="p-20 flex flex-col items-center justify-center">
            <Loader2
              className="animate-spin text-blue-600"
              size={32}
              weight="bold"
            />
          </div>
        ) : appointment ? (
          <div className="p-6">
            {isEditing ? (
              /* EDIT MODE FORM */
              <form onSubmit={handleUpdateSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 ml-1">
                    Provider
                  </label>
                  <Select
                    options={[
                      { label: "Select a provider", value: "" },
                      ...workersList.map((w: Worker) => ({
                        label: `${w.first_name} ${w.last_name}`,
                        value: w.id,
                      })),
                    ]}
                    value={formData.provider_id || ""}
                    onChange={(val) =>
                      setFormData({ ...formData, provider_id: val })
                    }
                    className="w-full bg-gray-50 hover:bg-gray-50/80 border border-gray-200 text-gray-700 text-sm font-medium rounded-lg px-3 py-3 focus:ring-2 focus:ring-gray-200 focus:border-gray-900 transition-all cursor-pointer outline-none flex items-center justify-between"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 ml-1">
                    Scheduled Time
                  </label>
                  <input
                    type="datetime-local"
                    className="w-full p-3 bg-gray-50 hover:bg-gray-50/80 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm transition-all text-gray-700"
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
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 ml-1">
                      Visit Mode
                    </label>
                    <Select
                      options={[
                        { label: "In Person", value: "in_person" },
                        { label: "Telehealth", value: "telehealth" },
                      ]}
                      value={formData.visit_mode || "in_person"}
                      onChange={(val) =>
                        setFormData({
                          ...formData,
                          visit_mode: val as "in_person" | "telehealth",
                        })
                      }
                      className="w-full bg-gray-50 hover:bg-gray-50/80 border border-gray-200 text-gray-700 text-sm font-medium rounded-lg px-3 py-3 focus:ring-2 focus:ring-gray-200 focus:border-gray-900 transition-all cursor-pointer outline-none flex items-center justify-between"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 ml-1">
                      Type
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Checkup"
                      className="w-full p-3 bg-gray-50 hover:bg-gray-50/80 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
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

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-3 font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updateMutation.isPending}
                    className="flex-1 py-3 bg-[#1A237E] text-white font-medium rounded-lg flex items-center justify-center gap-2 hover:bg-[#1A237E]/90 transition-all shadow-md shadow-blue-900/10"
                  >
                    {updateMutation.isPending ? (
                      <Loader2
                        className="animate-spin"
                        size={18}
                        weight="bold"
                      />
                    ) : (
                      <Save size={18} weight="duotone" />
                    )}
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              /* VIEW MODE DISPLAY */
              <div className="space-y-6">
                {/* Header Info: Type & ID */}
                <div className="border-b border-gray-100 pb-5 mb-2">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {appointment.appointment_type || "General Appointment"}
                  </h3>
                  <div className="flex flex-wrap gap-3 text-xs font-medium text-gray-500">
                    <span className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md border border-blue-100">
                      <UserIcon size={14} weight="duotone" />
                      {appointment.patient_name}
                    </span>
                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-gray-100 bg-gray-50 text-gray-600 font-mono">
                      ID: {appointment.patient_id}
                    </span>
                  </div>
                </div>

                {/* Status & Visit Mode */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3.5 bg-gray-50/50 rounded-xl border border-gray-100">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase flex items-center gap-1.5 mb-1.5 tracking-wider">
                      <CheckCircleIcon size={12} weight="duotone" /> Status
                    </label>
                    <span
                      className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full border uppercase tracking-wide ${
                        appointment.status === "scheduled"
                          ? "bg-blue-100/50 text-blue-700 border-blue-200"
                          : appointment.status === "completed"
                            ? "bg-green-100/50 text-green-700 border-green-200"
                            : "bg-gray-100 text-gray-700 border-gray-200"
                      }`}
                    >
                      {appointment.status}
                    </span>
                  </div>
                  <div className="p-3.5 bg-gray-50/50 rounded-xl border border-gray-100">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase flex items-center gap-1.5 mb-1.5 tracking-wider">
                      Visit Mode
                    </label>
                    <span className="font-semibold text-gray-700 text-sm capitalize flex items-center gap-2">
                      {appointment.visit_mode === "telehealth" ? (
                        <div className="w-2 h-2 rounded-full bg-purple-500" />
                      ) : (
                        <div className="w-2 h-2 rounded-full bg-orange-500" />
                      )}
                      {appointment.visit_mode?.replace("_", " ") || "In Person"}
                    </span>
                  </div>
                </div>

                {/* Date/Time & Created At */}
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                      Scheduled For
                    </label>
                    <div className="font-medium text-gray-900 text-sm">
                      <div className="text-gray-600 mb-0.5">
                        {new Date(
                          appointment.scheduled_time || ""
                        ).toLocaleDateString(undefined, {
                          weekday: "short",
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </div>
                      <div className="text-xl font-semibold text-[#1A237E]">
                        {new Date(
                          appointment.scheduled_time || ""
                        ).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                      Created On
                    </label>
                    <p className="font-medium text-gray-500 text-xs mt-1">
                      {appointment.created_at
                        ? new Date(
                            appointment.created_at
                          ).toLocaleDateString() +
                          " at " +
                          new Date(appointment.created_at).toLocaleTimeString(
                            [],
                            { hour: "2-digit", minute: "2-digit" }
                          )
                        : "N/A"}
                    </p>
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase flex items-center gap-1.5 tracking-wider">
                    Notes
                  </label>
                  <div className="p-4 bg-yellow-50/30 border border-yellow-100 rounded-lg text-sm text-gray-800 leading-relaxed font-medium">
                    {appointment.notes ||
                      "No notes provided for this appointment."}
                  </div>
                </div>

                <div className="pt-4 space-y-3 border-t border-gray-100 mt-6">
                  {/* Status Change Buttons */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => completeMutation.mutate()}
                      disabled={
                        completeMutation.isPending ||
                        appointment.status === "completed"
                      }
                      className="flex items-center justify-center gap-2 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-all shadow-sm shadow-green-900/10 disabled:opacity-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:shadow-none"
                    >
                      <CheckCircleIcon size={18} weight="bold" /> Complete
                    </button>
                    <button
                      onClick={() => noShowMutation.mutate()}
                      disabled={
                        noShowMutation.isPending ||
                        appointment.status !== "scheduled"
                      }
                      className="flex items-center justify-center gap-2 py-3 bg-white border border-gray-200 text-gray-700 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200 font-semibold rounded-lg transition-all disabled:opacity-50 disabled:bg-gray-50 disabled:text-gray-400"
                    >
                      <AlertCircle size={18} weight="bold" /> No Show
                    </button>
                  </div>

                  {/* Edit/Cancel Buttons */}
                  <div className="flex flex-col md:flex-row gap-3">
                    <button
                      onClick={handleEnableEditing}
                      className="flex-1 flex items-center justify-center gap-2 py-3 bg-white border border-gray-200 text-gray-600 font-medium rounded-lg hover:bg-gray-50 transition-all shadow-sm"
                    >
                      <FileEdit size={18} weight="bold" /> Edit Details
                    </button>
                    <button
                      onClick={() => {
                        if (confirm("Cancel this appointment?"))
                          cancelMutation.mutate();
                      }}
                      disabled={cancelMutation.isPending}
                      className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-50 text-red-600 border border-red-100 font-medium rounded-lg hover:bg-red-100 transition-all"
                    >
                      <TrashIcon size={18} weight="bold" /> Cancel Visit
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
