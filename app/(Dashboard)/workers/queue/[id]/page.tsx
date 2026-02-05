"use client";

import React, { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Phone,
  MapPin,
  History,
  Bot,
  AlertCircle,
  FileText,
  Beaker,
  Edit3,
  Save,
  Loader2,
} from "lucide-react";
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

  /* ---------------- 3. MUTATIONS ---------------- */
  const updateMutation = useMutation({
    mutationFn: (data: Partial<CreatePatientDTO>) =>
      patientsApi.updatePatient(patientId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patient", patientId] });
      setIsEditing(false);
      toast.success("Clinical records updated");
    },
    onError: () => toast.error("Failed to update patient data"),
  });

  if (!isValidId || loadingPatient) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (isPatientError || !patient) {
    return (
      <div className="p-20 text-center">
        <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
        <h2 className="text-xl font-bold">Patient Not Found</h2>
        <button
          onClick={() => router.back()}
          className="mt-4 text-indigo-600 font-bold"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <button
          onClick={() => router.push("/workers/queue")}
          className="flex items-center text-slate-500 font-bold hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" /> Back to Queue
        </button>

        <div className="flex gap-3">
          {isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="px-6 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={() => updateMutation.mutate(formData)}
                disabled={updateMutation.isPending}
                className="flex items-center gap-2 bg-emerald-500 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg disabled:opacity-50"
              >
                {updateMutation.isPending ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <Save size={18} />
                )}
                Save Changes
              </button>
            </>
          ) : (
            <button
              onClick={handleStartEdit}
              className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-6 py-2.5 rounded-xl font-bold hover:bg-slate-50 transition-all"
            >
              <Edit3 size={18} /> Edit Profile
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Patient Info */}
        <div className="lg:col-span-8 space-y-8">
          {/* Identity Card */}
          <div className="bg-[#1A237E] rounded-[40px] p-8 text-white shadow-2xl relative overflow-hidden">
            <div className="relative z-10 flex items-center gap-6">
              <div className="h-20 w-20 rounded-2xl bg-white/10 flex items-center justify-center text-3xl font-black border border-white/20">
                {patient.first_name?.[0]}
                {patient.last_name?.[0]}
              </div>
              <div>
                {isEditing ? (
                  <div className="flex gap-2">
                    <input
                      className="bg-white/10 border border-white/20 rounded-lg px-3 py-1 text-2xl font-bold outline-none focus:ring-2 focus:ring-blue-400 w-full"
                      value={formData.first_name || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, first_name: e.target.value })
                      }
                    />
                    <input
                      className="bg-white/10 border border-white/20 rounded-lg px-3 py-1 text-2xl font-bold outline-none focus:ring-2 focus:ring-blue-400 w-full"
                      value={formData.last_name || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, last_name: e.target.value })
                      }
                    />
                  </div>
                ) : (
                  <h1 className="text-4xl font-black uppercase tracking-tight">
                    {patient.first_name} {patient.last_name}
                  </h1>
                )}
                <p className="text-blue-200 font-bold mt-1 opacity-80">
                  {patient.patient_uid} • {patient.status}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <EditableCard
              icon={<Phone size={16} className="text-blue-600" />}
              label="Contact"
              isEditing={isEditing}
              value={patient.phone}
              editNode={
                <input
                  className="w-full font-bold border-b border-blue-200 outline-none focus:border-blue-600 bg-transparent"
                  value={formData.phone || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                />
              }
            />
            <EditableCard
              icon={<MapPin size={16} className="text-red-500" />}
              label="Address"
              isEditing={isEditing}
              value={patient.address}
              editNode={
                <input
                  className="w-full font-bold border-b border-red-200 outline-none focus:border-red-600 bg-transparent"
                  value={formData.address || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                />
              }
            />
            <EditableCard
              icon={<Beaker size={16} className="text-amber-500" />}
              label="Primary Condition"
              isEditing={isEditing}
              value={patient.primary_condition}
              editNode={
                <select
                  className="w-full font-bold border-b border-amber-200 outline-none bg-transparent"
                  value={formData.primary_condition || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      primary_condition: e.target.value,
                    })
                  }
                >
                  <option value="hiv">HIV</option>
                  <option value="hypertension">Hypertension</option>
                  <option value="diabetes">Diabetes</option>
                </select>
              }
            />
          </div>

          <div
            className={`p-8 rounded-4xl border-2 transition-all ${isEditing ? "bg-white border-indigo-600 shadow-xl" : "bg-white border-slate-100"}`}
          >
            <h4 className="font-black text-slate-400 mb-4 flex items-center gap-2 uppercase text-[10px] tracking-widest">
              <History size={16} /> Clinical History
            </h4>
            {isEditing ? (
              <textarea
                className="w-full p-4 rounded-xl border border-slate-200 min-h-32 outline-none focus:ring-2 focus:ring-indigo-100"
                value={formData.medical_history || ""}
                onChange={(e) =>
                  setFormData({ ...formData, medical_history: e.target.value })
                }
              />
            ) : (
              <p className="text-slate-700 leading-relaxed font-medium">
                {patient.medical_history || "No history recorded."}
              </p>
            )}
          </div>

          {/* Diagnostic Profiles */}
          <div className="space-y-6">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
              <FileText className="text-indigo-600" /> Diagnostic Profiles
            </h3>
            {patient.hiv_profile && (
              <ProfileDetailSection
                title="HIV Profile"
                data={patient.hiv_profile}
                theme="red"
              />
            )}
            {patient.hypertension_profile && (
              <ProfileDetailSection
                title="Hypertension"
                data={patient.hypertension_profile}
                theme="emerald"
              />
            )}
            {patient.diabetes_profile && (
              <ProfileDetailSection
                title="Diabetes"
                data={patient.diabetes_profile}
                theme="amber"
              />
            )}
          </div>
        </div>

        {/* Right Column: AI Activity */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-4xl p-8 border border-slate-100 shadow-sm sticky top-8">
            <h3 className="font-black text-slate-800 mb-6 flex items-center gap-2">
              <Bot className="text-indigo-600" /> AI ACTIVITY LOGS
            </h3>

            <div className="space-y-6 max-h-125 overflow-y-auto pr-2 custom-scrollbar">
              {loadingActions ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-20 bg-slate-50 rounded-2xl" />
                  <div className="h-20 bg-slate-50 rounded-2xl" />
                </div>
              ) : (
                actions?.map((action) => (
                  <div
                    key={action.id}
                    className="relative pl-6 border-l-2 border-slate-100 pb-2"
                  >
                    <div
                      className={`absolute -left-2.25 top-0 w-4 h-4 rounded-full border-2 border-white ${action.status === "executed" ? "bg-emerald-500" : "bg-amber-500"}`}
                    />
                    <div className="bg-slate-50 rounded-2xl p-4 hover:bg-slate-100 transition-colors">
                      <div className="flex justify-between text-[10px] font-black uppercase text-indigo-600 mb-2">
                        <span>{action.action_type}</span>
                        <span className="text-slate-400">
                          {new Date(action.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 font-bold leading-relaxed">
                        {action.ai_reasoning}
                      </p>
                    </div>
                  </div>
                ))
              )}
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
}: EditableCardProps) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
      <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
        {icon} {label}
      </h5>
      {isEditing ? (
        editNode
      ) : (
        <p className="font-bold text-slate-800">{value || "N/A"}</p>
      )}
    </div>
  );
}

function ProfileDetailSection({
  title,
  data,
  theme,
}: ProfileDetailSectionProps) {
  const themes: Record<string, string> = {
    red: "bg-red-50/50 border-red-100",
    emerald: "bg-emerald-50/50 border-emerald-100",
    amber: "bg-amber-50/50 border-amber-100",
  };

  return (
    <div className={`p-8 rounded-4xl border-2 ${themes[theme]}`}>
      <h4 className="text-[10px] font-black uppercase tracking-widest mb-6 opacity-50">
        {title}
      </h4>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {Object.entries(data).map(([key, value]) => {
          if (
            value === null ||
            value === undefined ||
            typeof value === "object"
          )
            return null;
          return (
            <div key={key}>
              <p className="text-[9px] font-black text-slate-400 uppercase truncate mb-1">
                {key.replace(/_/g, " ")}
              </p>
              <p className="text-xs font-bold text-slate-800 uppercase">
                {String(value)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
