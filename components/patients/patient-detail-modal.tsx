"use client";

import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  XIcon,
  PhoneIcon,
  MapPinIcon,
  ClockCounterClockwiseIcon as HistoryIcon,
  RobotIcon as BotIcon,
  ClockIcon,
  WarningCircleIcon as AlertCircleIcon,
  FileTextIcon,
  FlaskIcon,
  PencilSimpleLineIcon as Edit3Icon,
  FloppyDiskIcon as SaveIcon,
  CircleNotchIcon as Loader2Icon,
  CheckCircleIcon,
} from "@phosphor-icons/react";
import { patientsApi, CreatePatientDTO } from "@/app/lib/api/patients";
import { toast } from "sonner";
import { Select } from "@/components/ui/select";

interface PatientDetailsModalProps {
  patientId: string;
  onClose: () => void;
}

export default function PatientDetailsModal({
  patientId,
  onClose,
}: PatientDetailsModalProps) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  /* ---------------- 1. DATA FETCHING ---------------- */

  const {
    data: patient,
    isLoading: loadingPatient,
    isError: isPatientError,
  } = useQuery({
    queryKey: ["patient", patientId],
    queryFn: () => patientsApi.getPatient(patientId),
    enabled: !!patientId && patientId !== "undefined",
  });

  const { data: actions, isLoading: loadingActions } = useQuery({
    queryKey: ["patient-actions", patientId],
    queryFn: () => patientsApi.getPatientAgentActions(patientId),
    enabled: !!patientId && patientId !== "undefined",
  });

  const initialFormData = useMemo<Partial<CreatePatientDTO>>(() => {
    if (!patient) return {};
    return {
      first_name: patient.first_name || "",
      last_name: patient.last_name || "",
      phone: patient.phone || "",
      email: patient.email || "",
      address: patient.address || "",
      medical_history: patient.medical_history || "",
      primary_condition: patient.primary_condition || "",
      gender: patient.gender || "male",
    };
  }, [patient]);

  const [formData, setFormData] =
    useState<Partial<CreatePatientDTO>>(initialFormData);

  React.useEffect(() => {
    if (!isEditing && patient) {
      setFormData(initialFormData);
    }
  }, [initialFormData, isEditing, patient]);

  /* ---------------- 2. MUTATIONS ---------------- */

  const updateMutation = useMutation({
    mutationFn: (data: Partial<CreatePatientDTO>) =>
      patientsApi.updatePatient(patientId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patient", patientId] });
      queryClient.invalidateQueries({ queryKey: ["team-patients"] });
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      setIsEditing(false);
      toast.success("Clinical records updated");
    },
    onError: () => toast.error("Failed to update patient data"),
  });

  /* ---------------- 3. RENDER LOGIC ---------------- */

  if (loadingPatient) {
    return (
      <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div className="bg-white p-6 md:p-10 rounded-4xl md:rounded-[40px] flex flex-col items-center gap-4 border border-gray-200">
          <Loader2Icon
            className="w-10 h-10 md:w-12 md:h-12 text-[#1A237E] animate-spin"
            weight="bold"
          />
          <p className="text-gray-500 font-medium tracking-tight text-center">
            Retrieving Patient File...
          </p>
        </div>
      </div>
    );
  }

  if (isPatientError || !patient) {
    return (
      <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div className="bg-white p-8 rounded-3xl max-w-sm w-full text-center border border-gray-200">
          <AlertCircleIcon
            className="text-red-500 mx-auto mb-4"
            size={48}
            weight="duotone"
          />
          <h2 className="text-lg font-medium text-gray-800">
            Connection Error
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            Could not sync with clinical database.
          </p>
          <button
            onClick={onClose}
            className="w-full bg-[#1A237E] text-white py-3 rounded-xl font-medium"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-2 md:p-4 bg-black/70 backdrop-blur-md">
      <div className="bg-white w-full max-w-6xl max-h-[98vh] md:max-h-[94vh] rounded-3xl md:rounded-[40px] border border-gray-200 overflow-hidden flex flex-col">
        {/* HEADER - Updated for Dynamic Expansion */}
        <div className="shrink-0 p-5 md:p-8 border-b border-gray-100 bg-[#1A237E] text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 pointer-events-none" />

          <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-6 relative z-10">
            {/* Identity Group */}
            <div className="flex items-center gap-4 md:gap-6 flex-1 min-w-0">
              <div className="h-14 w-14 md:h-16 md:w-16 shrink-0 rounded-xl md:rounded-2xl bg-white/10 flex items-center justify-center text-xl md:text-3xl font-black border border-white/20">
                {patient.first_name?.[0]}
                {patient.last_name?.[0]}
              </div>

              <div className="min-w-0 flex-1">
                {isEditing ? (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      className="bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-base md:text-2xl font-medium outline-none focus:ring-2 focus:ring-blue-400 w-full"
                      value={formData.first_name ?? ""}
                      onChange={(e) =>
                        setFormData({ ...formData, first_name: e.target.value })
                      }
                    />
                    <input
                      className="bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-base md:text-2xl font-medium outline-none focus:ring-2 focus:ring-blue-400 w-full"
                      value={formData.last_name ?? ""}
                      onChange={(e) =>
                        setFormData({ ...formData, last_name: e.target.value })
                      }
                    />
                  </div>
                ) : (
                  <h2 className="text-xl md:text-3xl font-black tracking-tight uppercase truncate">
                    {patient.first_name} {patient.last_name}
                  </h2>
                )}
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="text-blue-200 text-[9px] md:text-[10px] font-black bg-white/10 px-2 py-1 rounded-full uppercase tracking-widest border border-white/5">
                    {patient.patient_uid}
                  </span>
                  <span
                    className={`text-[9px] md:text-[10px] px-2 py-1 rounded-full font-black uppercase tracking-widest border ${
                      patient.status === "active"
                        ? "bg-green-500/20 text-green-300 border-green-500/30"
                        : "bg-gray-500/20 text-gray-300 border-gray-500/30"
                    }`}
                  >
                    {patient.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions Group - Flex-1 on mobile ensures it takes space without overlapping */}
            <div className="flex flex-col sm:flex-row items-stretch lg:items-center gap-3 w-full lg:w-auto">
              {isEditing ? (
                <button
                  onClick={() => updateMutation.mutate(formData)}
                  disabled={updateMutation.isPending}
                  className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3.5 md:py-3 rounded-xl md:rounded-2xl transition-all font-black text-sm border border-emerald-500 disabled:opacity-50"
                >
                  {updateMutation.isPending ? (
                    <Loader2Icon className="animate-spin" size={18} />
                  ) : (
                    <SaveIcon size={18} weight="duotone" />
                  )}
                  <span className="uppercase tracking-tight">Save Changes</span>
                </button>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-3.5 md:py-3 rounded-xl md:rounded-2xl transition-all font-black text-sm border border-white/10 backdrop-blur-sm"
                >
                  <Edit3Icon size={18} weight="bold" />
                  <span className="uppercase tracking-tight">
                    Update Profile
                  </span>
                </button>
              )}

              <button
                onClick={onClose}
                className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-white/5 hover:bg-red-500 text-white px-6 py-3.5 md:py-3 rounded-xl md:rounded-2xl transition-all font-black text-sm border border-white/10"
              >
                <XIcon size={18} weight="bold" className="lg:hidden" />
                <span className="lg:hidden uppercase tracking-tight">
                  Close File
                </span>
                <XIcon size={28} weight="bold" className="hidden lg:block" />
              </button>
            </div>
          </div>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto p-4 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-10 bg-gray-50/30">
          <div className="lg:col-span-8 space-y-6 md:space-y-10">
            {/* Contact Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              <EditableCard
                icon={
                  <PhoneIcon
                    size={14}
                    weight="duotone"
                    className="text-blue-600"
                  />
                }
                label="Primary Contact"
                isEditing={isEditing}
                value={patient.phone}
                editNode={
                  <input
                    className="w-full text-sm font-medium border-b-2 border-blue-100 py-1 outline-none focus:border-blue-600 bg-transparent"
                    value={formData.phone ?? ""}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                  />
                }
              />
              <EditableCard
                icon={
                  <MapPinIcon
                    size={14}
                    weight="duotone"
                    className="text-red-500"
                  />
                }
                label="Resident Address"
                isEditing={isEditing}
                value={patient.address}
                editNode={
                  <input
                    className="w-full text-sm font-medium border-b-2 border-red-100 py-1 outline-none focus:border-red-600 bg-transparent"
                    value={formData.address ?? ""}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                  />
                }
              />
              <EditableCard
                icon={
                  <FlaskIcon
                    size={14}
                    weight="duotone"
                    className="text-amber-500"
                  />
                }
                label="Primary Dx"
                isEditing={isEditing}
                value={patient.primary_condition}
                editNode={
                  <Select
                    options={[
                      { label: "HIV", value: "hiv" },
                      { label: "Hypertension", value: "hypertension" },
                      { label: "Diabetes", value: "diabetes" },
                    ]}
                    value={formData.primary_condition ?? ""}
                    onChange={(val) =>
                      setFormData({ ...formData, primary_condition: val })
                    }
                    className="w-full text-sm font-black border-b-2 border-amber-100 py-1 outline-none focus:border-amber-600 bg-transparent uppercase cursor-pointer flex justify-between tracking-widest text-amber-900"
                  />
                }
              />
            </div>

            {/* History Section */}
            <div
              className={`p-5 md:p-8 rounded-3xl md:rounded-4xl border-2 transition-all ${
                isEditing
                  ? "bg-white border-blue-600"
                  : "bg-blue-50/50 border-blue-100"
              }`}
            >
              <h4 className="font-black text-[#1A237E] mb-4 flex items-center gap-2 uppercase text-[10px] tracking-widest">
                <HistoryIcon size={16} weight="duotone" /> Longitudinal History
              </h4>
              {isEditing ? (
                <textarea
                  className="w-full p-4 rounded-xl border border-gray-200 text-sm min-h-30 outline-none focus:ring-4 focus:ring-blue-100 font-medium"
                  placeholder="Record patient history..."
                  value={formData.medical_history ?? ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      medical_history: e.target.value,
                    })
                  }
                />
              ) : (
                <p className="text-sm text-gray-700 leading-relaxed font-medium">
                  {patient.medical_history || "No clinical history provided."}
                </p>
              )}
            </div>

            {/* Diagnostic Profiles Grid */}
            <div className="space-y-6">
              <h3 className="text-lg md:text-xl font-black text-gray-900 flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileTextIcon
                    size={18}
                    weight="duotone"
                    className="text-blue-700"
                  />
                </div>
                Diagnostic Profiles
              </h3>

              <div className="grid grid-cols-1 gap-6">
                {patient.hiv_profile && (
                  <ProfileDetailSection
                    title="HIV Management"
                    data={patient.hiv_profile}
                    theme="red"
                  />
                )}
                {patient.hypertension_profile && (
                  <ProfileDetailSection
                    title="Hypertension Management"
                    data={patient.hypertension_profile}
                    theme="emerald"
                  />
                )}
                {patient.diabetes_profile && (
                  <ProfileDetailSection
                    title="Diabetes Management"
                    data={patient.diabetes_profile}
                    theme="amber"
                  />
                )}
                {!patient.hiv_profile &&
                  !patient.hypertension_profile &&
                  !patient.diabetes_profile && (
                    <div className="bg-gray-100/50 p-12 rounded-4xl text-center border-2 border-dashed border-gray-200">
                      <p className="text-gray-400 font-medium uppercase text-[10px] tracking-widest">
                        No Active Profiles
                      </p>
                    </div>
                  )}
              </div>
            </div>
          </div>

          {/* AI ACTIVITY */}
          <div className="lg:col-span-4 flex flex-col min-h-100 lg:min-h-0">
            <div className="bg-white rounded-3xl md:rounded-[40px] p-6 md:p-8 border border-gray-200 flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <h3 className="flex items-center gap-3 text-base md:text-lg font-black text-[#1A237E]">
                  <BotIcon
                    size={20}
                    weight="duotone"
                    className="text-blue-600"
                  />{" "}
                  AI ACTIVITY
                </h3>
                <span className="bg-blue-50 text-blue-700 text-[10px] font-black px-3 py-1 rounded-full border border-blue-100">
                  LIVE
                </span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-6 pr-1 custom-scrollbar">
                {loadingActions ? (
                  <div className="space-y-4 animate-pulse">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-24 bg-gray-50 rounded-2xl" />
                    ))}
                  </div>
                ) : actions?.length ? (
                  <div className="relative border-l-2 border-gray-100 ml-2 pl-6 space-y-8">
                    {actions.map((action) => (
                      <div key={action.id} className="relative group">
                        <div
                          className={`absolute -left-7.75 top-1 w-5 h-5 rounded-full border-4 border-white ${
                            action.status === "executed"
                              ? "bg-green-500"
                              : "bg-amber-500"
                          }`}
                        />
                        <div className="bg-gray-50/80 p-4 rounded-[20px] border border-transparent group-hover:border-blue-200 group-hover:bg-white transition-all">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-[9px] font-black uppercase text-blue-600 tracking-tighter">
                              {action.action_type}
                            </span>
                            <span className="text-[8px] text-gray-400 font-medium">
                              {new Date(action.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-700 font-medium leading-relaxed mb-4">
                            {action.ai_reasoning}
                          </p>
                          <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                            <div className="flex items-center gap-2">
                              <div className="w-10 h-1 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-blue-600"
                                  style={{
                                    width: `${action.confidence_score * 100}%`,
                                  }}
                                />
                              </div>
                              <span className="text-[8px] font-black text-gray-400">
                                {(action.confidence_score * 100).toFixed(0)}%
                              </span>
                            </div>
                            {action.status === "executed" && (
                              <CheckCircleIcon
                                size={12}
                                weight="duotone"
                                className="text-green-500"
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <ClockIcon
                      size={40}
                      weight="duotone"
                      className="text-gray-100 mx-auto mb-4"
                    />
                    <p className="text-gray-400 text-[10px] font-medium uppercase tracking-widest">
                      No Recent Logs
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --- REUSABLE COMPONENTS --- */

function EditableCard({
  icon,
  label,
  value,
  isEditing,
  editNode,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | null | undefined;
  isEditing: boolean;
  editNode: React.ReactNode;
}) {
  return (
    <section className="bg-white p-4 md:p-6 rounded-3xl border border-gray-200 transition-all group">
      <h3 className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase mb-4 tracking-widest group-hover:text-blue-600 transition-colors">
        {icon} <span className="truncate">{label}</span>
      </h3>
      {isEditing ? (
        editNode
      ) : (
        <p className="text-gray-900 font-black text-sm truncate">
          {value || "NOT RECORDED"}
        </p>
      )}
    </section>
  );
}

function ProfileDetailSection({
  title,
  data,
  theme,
}: {
  title: string;
  data: Record<string, unknown>;
  theme: string;
}) {
  const themes: Record<string, string> = {
    red: "bg-red-50/30 border-red-100 text-red-900",
    emerald: "bg-emerald-50/30 border-emerald-100 text-emerald-900",
    amber: "bg-amber-50/30 border-amber-100 text-amber-900",
  };

  return (
    <div
      className={`p-6 md:p-8 rounded-4xl border-2 ${themes[theme]} hover:bg-white transition-all`}
    >
      <h4 className="font-black text-[10px] uppercase tracking-[0.2em] mb-6 opacity-60">
        {title}
      </h4>
      <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 md:gap-8">
        {Object.entries(data).map(([key, value]) => {
          if (
            value === null ||
            value === undefined ||
            typeof value === "object"
          )
            return null;
          const label = key.replace(/_/g, " ");
          let displayValue = String(value);
          if (typeof value === "boolean") displayValue = value ? "YES" : "NO";
          if (key.includes("date") && typeof value === "string") {
            displayValue = new Date(value).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            });
          }

          return (
            <div key={key} className="space-y-1 min-w-0">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter leading-none truncate">
                {label}
              </p>
              <p className="text-[11px] font-black text-gray-800 wrap-break-word md:truncate uppercase">
                {displayValue}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
