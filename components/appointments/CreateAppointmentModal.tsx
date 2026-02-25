"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  XIcon,
  UserIcon,
  BriefcaseIcon,
  CalendarBlankIcon as Calendar,
  FileTextIcon,
  CircleNotchIcon as LoaderIcon,
} from "@phosphor-icons/react";
import { patientsApi, Patient } from "@/app/lib/api/patients";
import { workersApi, Worker } from "@/app/lib/api/workers";
import {
  appointmentsApi,
  CreateAppointmentDTO,
} from "@/app/lib/api/appointments";
import { Select } from "@/components/ui/select";

interface CreateAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDateTime?: string;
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
  initialDateTime,
}: CreateAppointmentModalProps) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<CreateAppointmentDTO>({
    patient_id: "",
    provider_id: "",
    scheduled_time: initialDateTime || "",
    appointment_type: "",
    visit_mode: "in_person",
    notes: "",
  });

  // Update effect if initialDateTime changes
  React.useEffect(() => {
    if (initialDateTime) {
      setFormData((prev) => ({ ...prev, scheduled_time: initialDateTime }));
    }
  }, [initialDateTime]);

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
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 shrink-0">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                New Appointment
              </h2>
              <p className="text-xs text-gray-500 font-medium mt-0.5">
                Schedule a visit for a patient
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-gray-200 text-gray-400 hover:text-gray-600"
            >
              <XIcon size={20} weight="bold" />
            </button>
          </div>

          {/* Scrollable Form */}
          <form
            onSubmit={handleSubmit}
            className="p-6 space-y-5 overflow-y-auto scrollbar-hide"
          >
            {/* Patient Selection */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5 ml-1">
                <UserIcon
                  size={14}
                  weight="duotone"
                  className="text-gray-400"
                />{" "}
                Select Patient
              </label>
              <div className="relative">
                <Select
                  options={[
                    { label: "Choose a patient...", value: "" },
                    ...(patientsRes?.data?.patients?.map((p: Patient) => ({
                      label: `${p.first_name} ${p.last_name}`,
                      value: p.id,
                    })) || []),
                  ]}
                  value={formData.patient_id}
                  onChange={(val) =>
                    setFormData({ ...formData, patient_id: val })
                  }
                  className="w-full bg-gray-50 hover:bg-gray-50/80 border border-gray-200 text-gray-700 text-sm font-medium rounded-lg px-3 py-3 focus:ring-2 focus:ring-gray-200 focus:border-gray-900 transition-all cursor-pointer outline-none flex items-center justify-between"
                />
              </div>
            </div>

            {/* Worker Selection */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5 ml-1">
                <BriefcaseIcon
                  size={14}
                  weight="duotone"
                  className="text-gray-400"
                />{" "}
                Assign Provider
              </label>
              <div className="relative">
                <Select
                  options={[
                    { label: "Choose a provider...", value: "" },
                    ...workersList.map((w: Worker) => ({
                      label: `${w.first_name} ${w.last_name} (${w.role})`,
                      value: w.id,
                    })),
                  ]}
                  value={formData.provider_id}
                  onChange={(val) =>
                    setFormData({ ...formData, provider_id: val })
                  }
                  className="w-full bg-gray-50 hover:bg-gray-50/80 border border-gray-200 text-gray-700 text-sm font-medium rounded-lg px-3 py-3 focus:ring-2 focus:ring-gray-200 focus:border-gray-900 transition-all cursor-pointer outline-none flex items-center justify-between"
                />
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5 ml-1">
                  <Calendar
                    size={14}
                    weight="duotone"
                    className="text-gray-400"
                  />{" "}
                  Date & Time
                </label>
                <input
                  type="datetime-local"
                  required
                  className="w-full p-3 bg-gray-50 hover:bg-gray-50/80 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm transition-all text-gray-700"
                  value={formData.scheduled_time}
                  onChange={(e) =>
                    setFormData({ ...formData, scheduled_time: e.target.value })
                  }
                />
              </div>

              {/* Visit Mode */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5 ml-1">
                  <Calendar size={14} className="text-gray-400" /> Visit Mode
                </label>
                <div className="relative">
                  <Select
                    options={[
                      { label: "In Person", value: "in_person" },
                      { label: "Telehealth", value: "telehealth" },
                    ]}
                    value={formData.visit_mode}
                    onChange={(val) =>
                      setFormData({
                        ...formData,
                        visit_mode: val as "in_person" | "telehealth",
                      })
                    }
                    className="w-full bg-gray-50 hover:bg-gray-50/80 border border-gray-200 text-gray-700 text-sm font-medium rounded-lg px-3 py-3 focus:ring-2 focus:ring-gray-200 focus:border-gray-900 transition-all cursor-pointer outline-none flex items-center justify-between"
                  />
                </div>
              </div>
            </div>

            {/* Appointment Type */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5 ml-1">
                <FileTextIcon
                  size={14}
                  weight="duotone"
                  className="text-gray-400"
                />{" "}
                Appointment Type
              </label>
              <input
                type="text"
                placeholder="e.g. Monthly Checkup"
                required
                className="w-full p-3 bg-gray-50 hover:bg-gray-50/80 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm transition-all"
                value={formData.appointment_type}
                onChange={(e) =>
                  setFormData({ ...formData, appointment_type: e.target.value })
                }
              />
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5 ml-1">
                <FileTextIcon
                  size={14}
                  weight="duotone"
                  className="text-gray-400"
                />{" "}
                Notes (Optional)
              </label>
              <textarea
                placeholder="Additional instructions or notes..."
                className="w-full p-3 bg-gray-50 hover:bg-gray-50/80 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm resize-none transition-all"
                rows={3}
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
              />
            </div>

            {/* Actions */}
            <div className="pt-2 flex flex-col md:flex-row gap-3">
              <button
                type="button"
                onClick={onClose}
                className="order-2 md:order-1 flex-1 py-3 font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="order-1 md:order-2 flex-2 py-3 font-medium text-white bg-[#1A237E] rounded-lg hover:bg-[#1A237E]/90 transition-all shadow-md shadow-blue-900/10 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {createMutation.isPending ? (
                  <>
                    <LoaderIcon
                      className="animate-spin"
                      size={18}
                      weight="bold"
                    />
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
