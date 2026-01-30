"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { X, User, Briefcase, Calendar, FileText, Loader2 } from "lucide-react";
import { patientsApi, Patient } from "@/app/lib/api/patients";
import { workersApi, Worker } from "@/app/lib/api/workers";
import {
  appointmentsApi,
  CreateAppointmentDTO,
} from "@/app/lib/api/appointments";

interface CreateAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Type for the workers API response envelope
interface WorkersApiResponse {
  status: string;
  status_code: number;
  message: string;
  data: {
    workers: Worker[];
    total: number;
    skip: number;
    limit: number;
  };
}

export default function CreateAppointmentModal({
  isOpen,
  onClose,
}: CreateAppointmentModalProps) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<CreateAppointmentDTO>({
    patient_id: "",
    provider_id: "",
    scheduled_time: "",
    appointment_type: "",
    visit_mode: "in_person",
    notes: "",
  });

  /* ---------------- 1. DATA FETCHING ---------------- */

  const { data: patientsRes } = useQuery({
    queryKey: ["patients", "list-simple"],
    queryFn: () => patientsApi.listPatients(0, 100),
    enabled: isOpen,
  });

  const { data: workersRes } = useQuery({
    queryKey: ["workers", "list-simple"],
    queryFn: () => workersApi.listWorkers(),
    enabled: isOpen,
  });

  // Safely derive the workers array from the response envelope
  // Type assertion to handle the API response structure
  const workersList: Worker[] =
    (workersRes as WorkersApiResponse)?.data?.workers || [];

  /* ---------------- 2. MUTATION ---------------- */

  const createMutation = useMutation({
    mutationFn: (data: CreateAppointmentDTO) => appointmentsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      onClose();
      setFormData({
        patient_id: "",
        provider_id: "",
        scheduled_time: "",
        appointment_type: "",
        visit_mode: "in_person",
        notes: "",
      });
    },
    onError: (error) => {
      console.error("Submission error:", error);
    },
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: CreateAppointmentDTO = {
      ...formData,
      scheduled_time: new Date(formData.scheduled_time).toISOString(),
    };
    createMutation.mutate(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg my-auto animate-in fade-in zoom-in duration-200">
        <div className="bg-white rounded-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="px-6 md:px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 shrink-0">
            <div>
              <h2 className="text-xl md:text-2xl font-black text-[#1A237E]">
                New Appointment
              </h2>
              <p className="text-xs md:text-sm text-gray-500 font-medium">
                Schedule a visit for a patient
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-200 rounded-full transition-colors"
            >
              <X size={24} className="text-gray-400" />
            </button>
          </div>

          {/* Scrollable Form */}
          <form
            onSubmit={handleSubmit}
            className="p-6 md:p-8 space-y-5 overflow-y-auto scrollbar-hide"
          >
            {/* Patient Selection */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <User size={14} /> Select Patient
              </label>
              <select
                required
                className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm appearance-none"
                value={formData.patient_id}
                onChange={(e) =>
                  setFormData({ ...formData, patient_id: e.target.value })
                }
              >
                <option value="">Choose a patient...</option>
                {patientsRes?.data?.patients?.map((p: Patient) => (
                  <option key={p.id} value={p.id}>
                    {p.first_name} {p.last_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Worker Selection */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <Briefcase size={14} /> Assign Provider
              </label>
              <select
                required
                className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm appearance-none"
                value={formData.provider_id}
                onChange={(e) =>
                  setFormData({ ...formData, provider_id: e.target.value })
                }
              >
                <option value="">Choose a provider...</option>
                {workersList.map((w: Worker) => (
                  <option key={w.id} value={w.id}>
                    {w.first_name} {w.last_name} ({w.role})
                  </option>
                ))}
              </select>
            </div>

            {/* Date & Time */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <Calendar size={14} /> Schedule Date & Time
              </label>
              <input
                type="datetime-local"
                required
                className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                value={formData.scheduled_time}
                onChange={(e) =>
                  setFormData({ ...formData, scheduled_time: e.target.value })
                }
              />
            </div>

            {/* Appointment Type */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <FileText size={14} /> Appointment Type
              </label>
              <input
                type="text"
                placeholder="e.g. Monthly Checkup"
                required
                className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                value={formData.appointment_type}
                onChange={(e) =>
                  setFormData({ ...formData, appointment_type: e.target.value })
                }
              />
            </div>

            {/* Visit Mode */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <Calendar size={14} /> Visit Mode
              </label>
              <select
                required
                className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm appearance-none"
                value={formData.visit_mode}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    visit_mode: e.target.value as "in_person" | "telehealth",
                  })
                }
              >
                <option value="in_person">In Person</option>
                <option value="telehealth">Telehealth</option>
              </select>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <FileText size={14} /> Notes (Optional)
              </label>
              <textarea
                placeholder="Additional notes..."
                className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm resize-none"
                rows={3}
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
              />
            </div>

            {/* Actions */}
            <div className="pt-4 flex flex-col md:flex-row gap-3">
              <button
                type="button"
                onClick={onClose}
                className="order-2 md:order-1 flex-1 py-4 font-bold text-gray-500 bg-gray-100 rounded-2xl hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="order-1 md:order-2 flex-2 py-4 font-bold text-white bg-[#1A237E] rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 disabled:bg-gray-400"
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Creating...</span>
                  </>
                ) : (
                  "Confirm Appointment"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
