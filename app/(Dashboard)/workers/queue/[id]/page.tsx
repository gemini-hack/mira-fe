"use client";

import React, { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CaretLeftIcon,
  PhoneIcon,
  MapPinIcon,
  ClockCounterClockwiseIcon,
  RobotIcon,
  WarningCircleIcon,
  FileTextIcon,
  FlaskIcon,
  PencilSimpleIcon,
  FloppyDiskIcon,
  SpinnerGapIcon,
} from "@phosphor-icons/react";
import {
  patientsApi,
  CreatePatientDTO,
  Patient,
  AgentAction,
} from "@/app/lib/api/patients";
import { toast } from "sonner";

/* ---------------- 0. TYPE DEFINITIONS ---------------- */

interface EditableCardProps {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
  isEditing: boolean;
  editNode: React.ReactNode;
}

interface ProfileDetailSectionProps {
  title: string;
  data: Record<string, unknown>;
  theme: "red" | "emerald" | "amber";
}

/* ---------------- 3. UI HELPERS & SUB-COMPONENTS ---------------- */

const formatValue = (value: unknown): string => {
  if (value === null || value === undefined) return "N/A";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
};

const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleString();
};

const EditableCard = ({
  icon,
  label,
  value,
  isEditing: isEditingCard,
  editNode,
}: EditableCardProps) => (
  <div className="flex items-start gap-3 group">
    <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">{icon}</div>
    <div className="flex-1 min-w-0">
      <p className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
        {label}
      </p>
      {isEditingCard ? (
        editNode
      ) : (
        <p className="text-sm font-medium text-neutral-800 truncate mt-0.5">
          {value || "Not provided"}
        </p>
      )}
    </div>
  </div>
);

const ProfileDetailSection = ({
  title,
  data,
  theme,
}: ProfileDetailSectionProps) => {
  const themeClasses = {
    red: "bg-red-50 border-red-100",
    emerald: "bg-emerald-50 border-emerald-100",
    amber: "bg-amber-50 border-amber-100",
  };

  const titleColors = {
    red: "text-red-700",
    emerald: "text-emerald-700",
    amber: "text-amber-700",
  };

  return (
    <div className={`rounded-xl border p-4 ${themeClasses[theme]}`}>
      <h4 className={`text-sm font-medium mb-3 ${titleColors[theme]}`}>
        {title}
      </h4>
      <div className="space-y-2">
        {Object.entries(data).map(([key, value]) => (
          <div key={key} className="flex justify-between text-xs">
            <span className="text-neutral-500 capitalize">
              {key.replace(/_/g, " ")}
            </span>
            <span className="text-neutral-800 font-medium text-right max-w-[60%] truncate">
              {formatValue(value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------------- MAIN COMPONENT ---------------- */

export default function PatientDetailView() {
  const router = useRouter();
  const params = useParams();

  // Ensure patientId is valid and typed correctly
  const patientId = params?.id as string;
  const isValidId = !!patientId && patientId !== "undefined";

  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<CreatePatientDTO>>({});

  /* ---------------- 1. DATA FETCHING ---------------- */
  const {
    data: patient,
    isLoading: loadingPatient,
    isError: isPatientError,
  } = useQuery<Patient>({
    queryKey: ["patient", patientId],
    queryFn: () => patientsApi.getPatient(patientId),
    enabled: isValidId,
  });

  const { data: actions, isLoading: loadingActions } = useQuery<AgentAction[]>({
    queryKey: ["patient-actions", patientId],
    queryFn: () => patientsApi.getPatientAgentActions(patientId),
    enabled: isValidId,
  });

  /* ---------------- 2. EVENT HANDLERS ---------------- */
  const handleStartEdit = () => {
    if (patient) {
      setFormData({
        first_name: patient.first_name || "",
        last_name: patient.last_name || "",
        phone: patient.phone || "",
        address: patient.address || "",
        medical_history: patient.medical_history || "",
        primary_condition: patient.primary_condition || "",
      });
      setIsEditing(true);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const updateMutation = useMutation({
    mutationFn: (data: Partial<CreatePatientDTO>) =>
      patientsApi.updatePatient(patientId, data),
    onSuccess: () => {
      toast.success("Patient updated successfully");
      queryClient.invalidateQueries({ queryKey: ["patient", patientId] });
      setIsEditing(false);
    },
    onError: () => {
      toast.error("Failed to update patient");
    },
  });

  const handleSave = () => {
    updateMutation.mutate(formData);
  };

  /* ---------------- 5. LOADING & ERROR STATES ---------------- */

  if (!isValidId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-500">Invalid patient ID</p>
      </div>
    );
  }

  if (loadingPatient) {
    return (
      <div className="flex items-center justify-center min-h-screen gap-2">
        <SpinnerGapIcon
          className="h-6 w-6 animate-spin text-indigo-600"
          weight="duotone"
        />
        <p className="text-neutral-500">Loading patient data...</p>
      </div>
    );
  }

  if (isPatientError || !patient) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <WarningCircleIcon
          className="h-12 w-12 text-red-500"
          weight="duotone"
        />
        <p className="text-red-500">Failed to load patient</p>
        <button
          onClick={() => router.back()}
          className="text-indigo-600 hover:underline"
        >
          Go back
        </button>
      </div>
    );
  }

  /* ---------------- 6. MAIN RENDER ---------------- */

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-neutral-200/30">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="group flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-neutral-100 transition-colors"
              >
                <CaretLeftIcon
                  className="text-neutral-600 group-hover:text-neutral-900 transition-colors"
                  size={20}
                  weight="duotone"
                />
                <span className="text-sm font-medium text-neutral-600 group-hover:text-neutral-900">
                  Back
                </span>
              </button>
              <div className="h-6 w-px bg-neutral-200" />
              <div>
                <h1 className="text-xl font-medium text-neutral-900">
                  {patient.first_name} {patient.last_name}
                </h1>
                <p className="text-xs text-neutral-500 font-mono">
                  ID: {patientId?.slice(0, 8)}...
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <button
                    onClick={handleCancelEdit}
                    className="px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={updateMutation.isPending}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                  >
                    {updateMutation.isPending ? (
                      <SpinnerGapIcon
                        className="h-4 w-4 animate-spin"
                        weight="duotone"
                      />
                    ) : (
                      <FloppyDiskIcon size={16} weight="duotone" />
                    )}
                    Save
                  </button>
                </>
              ) : (
                <button
                  onClick={handleStartEdit}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors"
                >
                  <PencilSimpleIcon size={16} weight="duotone" />
                  Edit
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Basic Info */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h3 className="text-sm font-medium text-neutral-900 mb-4 uppercase tracking-wide">
                Contact Information
              </h3>
              <div className="space-y-4">
                <EditableCard
                  icon={<PhoneIcon size={16} weight="duotone" />}
                  label="Phone"
                  value={patient.phone}
                  isEditing={isEditing}
                  editNode={
                    <input
                      type="tel"
                      value={formData.phone || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="w-full text-sm mt-1 px-2 py-1 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  }
                />
                <EditableCard
                  icon={<MapPinIcon size={16} weight="duotone" />}
                  label="Address"
                  value={patient.address}
                  isEditing={isEditing}
                  editNode={
                    <input
                      type="text"
                      value={formData.address || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, address: e.target.value })
                      }
                      className="w-full text-sm mt-1 px-2 py-1 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  }
                />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h3 className="text-sm font-medium text-neutral-900 mb-4 uppercase tracking-wide">
                Medical Information
              </h3>
              <div className="space-y-4">
                <EditableCard
                  icon={<FileTextIcon size={16} weight="duotone" />}
                  label="Primary Condition"
                  value={patient.primary_condition}
                  isEditing={isEditing}
                  editNode={
                    <input
                      type="text"
                      value={formData.primary_condition || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          primary_condition: e.target.value,
                        })
                      }
                      className="w-full text-sm mt-1 px-2 py-1 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  }
                />
                <EditableCard
                  icon={
                    <ClockCounterClockwiseIcon size={16} weight="duotone" />
                  }
                  label="Medical History"
                  value={patient.medical_history}
                  isEditing={isEditing}
                  editNode={
                    <textarea
                      value={formData.medical_history || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          medical_history: e.target.value,
                        })
                      }
                      rows={3}
                      className="w-full text-sm mt-1 px-2 py-1 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                    />
                  }
                />
              </div>
            </div>
          </div>

          {/* Middle Column - Condition Profile */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <FlaskIcon
                  size={18}
                  className="text-indigo-600"
                  weight="duotone"
                />
                <h3 className="text-sm font-medium text-neutral-900 uppercase tracking-wide">
                  Condition Profile
                </h3>
              </div>
              {patient.condition_profile ? (
                <div className="space-y-4">
                  {patient.condition_profile.risk_factors && (
                    <ProfileDetailSection
                      title="Risk Factors"
                      data={patient.condition_profile.risk_factors}
                      theme="red"
                    />
                  )}
                  {patient.condition_profile.current_symptoms && (
                    <ProfileDetailSection
                      title="Current Symptoms"
                      data={patient.condition_profile.current_symptoms}
                      theme="amber"
                    />
                  )}
                  {patient.condition_profile.treatment_plan && (
                    <ProfileDetailSection
                      title="Treatment Plan"
                      data={patient.condition_profile.treatment_plan}
                      theme="emerald"
                    />
                  )}
                </div>
              ) : (
                <p className="text-sm text-neutral-500 italic">
                  No condition profile data available
                </p>
              )}
            </div>
          </div>

          {/* Right Column - Agent Actions */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <RobotIcon
                  size={18}
                  className="text-indigo-600"
                  weight="duotone"
                />
                <h3 className="text-sm font-medium text-neutral-900 uppercase tracking-wide">
                  AI Agent Actions
                </h3>
              </div>
              {loadingActions ? (
                <div className="flex items-center gap-2 text-neutral-500">
                  <SpinnerGapIcon
                    className="h-4 w-4 animate-spin"
                    weight="duotone"
                  />
                  <span className="text-sm">Loading actions...</span>
                </div>
              ) : actions && actions.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {actions.map((action, index) => (
                    <div
                      key={action.id || index}
                      className="p-3 rounded-xl bg-neutral-50 border border-neutral-100"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-indigo-600 uppercase">
                          {action.action_type?.replace(/_/g, " ") || "Action"}
                        </span>
                        <span className="text-[10px] text-neutral-400">
                          {formatDate(action.created_at)}
                        </span>
                      </div>
                      <p className="text-sm text-neutral-700">
                        {action.description || "No description"}
                      </p>
                      <span
                        className={`inline-block mt-2 text-[10px] font-medium px-2 py-0.5 rounded-full ${
                          action.status === "executed"
                            ? "bg-emerald-100 text-emerald-700"
                            : action.status === "pending"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-neutral-100 text-neutral-600"
                        }`}
                      >
                        {action.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-neutral-500 italic">
                  No agent actions recorded
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
