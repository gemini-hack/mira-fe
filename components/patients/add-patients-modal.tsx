"use client";

import React, { useState, useRef } from "react";
import {
  X,
  Stethoscope,
  ChevronRight,
  Save,
  Loader2,
  UploadCloud,
} from "lucide-react";
import {
  patientsApi,
  CreatePatientDTO,
  HivProfile,
  HypertensionProfile,
  DiabetesProfile,
  Patient,
} from "@/app/lib/api/patients";
import Button from "@/components/ui/button";
import AuthInput from "@/components/auth/auth-input";
import { toast } from "sonner";

/* -------------------- Type Definitions -------------------- */

interface AddPatientModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

interface ApiErrorResponse {
  response?: {
    data?: {
      detail?: Array<{ msg: string }>;
      message?: string;
    };
  };
  message?: string;
}

// Local types for form state to avoid "any"
type FormState = Partial<CreatePatientDTO>;
type SetFormState = React.Dispatch<React.SetStateAction<FormState>>;

export default function AddPatientModal({
  onClose,
  onSuccess,
}: AddPatientModalProps) {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isIngesting, setIsIngesting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<FormState>({
    first_name: "",
    last_name: "",
    date_of_birth: "",
    gender: "male",
    email: "",
    address: "",
    primary_condition: "none",
    monitoring_frequency: "weekly",
    preferred_contact_method: "sms",
    patient_uid: "",
    phone: "",
    primary_physician_id: "",
  });

  const [hivProfile, setHivProfile] = useState<Partial<HivProfile>>({});
  const [hypertensionProfile, setHypertensionProfile] = useState<
    Partial<HypertensionProfile>
  >({
    target_systolic: 130,
    target_diastolic: 80,
  });
  const [diabetesProfile, setDiabetesProfile] = useState<
    Partial<DiabetesProfile>
  >({
    target_hba1c: 7,
    target_fasting_glucose: 100,
  });

  /* -------------------- AI Ingestion Logic -------------------- */

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsIngesting(true);
    const toastId = toast.loading("Gemini is extracting patient data...");

    try {
      const extractedData: Patient = await patientsApi.ingestDocument(file);

      setFormData((prev) => ({
        ...prev,
        first_name: extractedData.first_name || "",
        last_name: extractedData.last_name || "",
        date_of_birth: extractedData.date_of_birth?.split("T")[0] || "",
        gender: extractedData.gender || "male",
        email: extractedData.email || "",
        address: extractedData.address || "",
        phone: extractedData.phone || "",
        primary_condition:
          extractedData.primary_condition?.toLowerCase() || "none",
      }));

      if (extractedData.hiv_profile) setHivProfile(extractedData.hiv_profile);
      if (extractedData.hypertension_profile)
        setHypertensionProfile(extractedData.hypertension_profile);
      if (extractedData.diabetes_profile)
        setDiabetesProfile(extractedData.diabetes_profile);

      toast.success("Data extracted! Please verify and complete the details.", {
        id: toastId,
      });
      setStep(2);
    } catch (error) {
      console.error("Ingestion Error:", error);
      toast.error("Failed to extract data. Please enter details manually.", {
        id: toastId,
      });
    } finally {
      setIsIngesting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  /* -------------------- Navigation Logic -------------------- */

  const nextStep = () => setStep((s) => s + 1);
  const prevStep = () => setStep((s) => s - 1);

  const getTotalSteps = () => {
    const condition = formData.primary_condition?.toLowerCase();
    return ["hiv", "hypertension", "diabetes"].includes(condition || "")
      ? 4
      : 3;
  };

  const handleSubmit = async () => {
    if (
      !formData.first_name ||
      !formData.last_name ||
      !formData.date_of_birth
    ) {
      toast.error("Please fill in all required identity fields in Step 1");
      setStep(1);
      return;
    }

    setIsSubmitting(true);
    try {
      const submissionData: CreatePatientDTO = {
        first_name: formData.first_name!,
        last_name: formData.last_name!,
        date_of_birth: formData.date_of_birth!,
        gender: formData.gender || "male",
        phone: formData.phone || "",
        email: formData.email || "",
        address: formData.address || "Not specified",
        primary_condition: formData.primary_condition || "none",
        monitoring_frequency: formData.monitoring_frequency || "weekly",
        preferred_contact_method: formData.preferred_contact_method || "sms",
        patient_uid: formData.patient_uid || "",
      };

      if (formData.primary_physician_id?.trim()) {
        submissionData.primary_physician_id = formData.primary_physician_id;
      }

      const condition = formData.primary_condition?.toLowerCase();
      if (condition === "hiv") submissionData.hiv_profile = hivProfile;
      if (condition === "hypertension")
        submissionData.hypertension_profile = hypertensionProfile;
      if (condition === "diabetes")
        submissionData.diabetes_profile = diabetesProfile;

      await patientsApi.createPatient(submissionData);
      toast.success("Patient registered successfully");
      onSuccess();
      onClose();
    } catch (error) {
      const apiError = error as ApiErrorResponse;
      const errorMsg =
        apiError.response?.data?.detail?.[0]?.msg ||
        apiError.message ||
        "Failed to create patient";
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const condition = formData.primary_condition?.toLowerCase();
  const totalSteps = getTotalSteps();

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-[2.5rem] max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Add New Patient
            </h2>
            <p className="text-sm text-gray-500 font-medium mt-1">
              Step {step} of {totalSteps}: {getStepTitle(step, condition)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white rounded-full transition-colors text-gray-400"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {step === 1 && (
            <div className="space-y-6">
              <div className="p-6 bg-indigo-50/50 border-2 border-dashed border-indigo-200 rounded-4xl text-center space-y-3 transition-all hover:bg-indigo-50 hover:border-indigo-300">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm text-indigo-600">
                  {isIngesting ? (
                    <Loader2 className="animate-spin" size={24} />
                  ) : (
                    <UploadCloud size={24} />
                  )}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-indigo-900">
                    Scan Medical Document
                  </h4>
                  <p className="text-xs text-indigo-700/70 mt-1 leading-relaxed">
                    Upload a chart, lab result, or PDF. <br />
                    Gemini will extract clinical details automatically.
                  </p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  ref={fileInputRef}
                  accept="image/*,.pdf"
                  onChange={handleFileUpload}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isIngesting}
                  className="bg-white border-indigo-200 text-indigo-600"
                >
                  {isIngesting ? "Extracting..." : "Upload & Auto-fill"}
                </Button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-100" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase font-bold text-gray-400 tracking-widest bg-white px-4">
                  Or manual entry
                </div>
              </div>

              {renderBasicInfo(formData, setFormData)}
            </div>
          )}

          {step === 2 && renderMedicalSelection(formData, setFormData)}

          {step === 3 && (
            <>
              {condition === "hiv" &&
                renderHivProfile(hivProfile, setHivProfile)}
              {condition === "hypertension" &&
                renderHypertensionProfile(
                  hypertensionProfile,
                  setHypertensionProfile
                )}
              {condition === "diabetes" &&
                renderDiabetesProfile(diabetesProfile, setDiabetesProfile)}
              {!["hiv", "hypertension", "diabetes"].includes(condition || "") &&
                renderContactPreferences(formData, setFormData)}
            </>
          )}

          {step === 4 && renderContactPreferences(formData, setFormData)}
        </div>

        <div className="p-8 border-t border-gray-100 flex justify-between items-center bg-white">
          <Button variant="outline" onClick={step === 1 ? onClose : prevStep}>
            {step === 1 ? "Cancel" : "Back"}
          </Button>

          {step < totalSteps ? (
            <Button onClick={nextStep} className="px-8">
              Next Step <ChevronRight size={18} className="ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              isLoading={isSubmitting}
              className="px-10 bg-green-600 text-white border-none"
            >
              <Save size={18} className="mr-2" /> Complete Registration
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------- Helper & Render Functions -------------------- */

function getStepTitle(step: number, condition?: string): string {
  if (step === 1) return "Identity & Personal Details";
  if (step === 2) return "Clinical Focus";
  const needsProfile = ["hiv", "hypertension", "diabetes"].includes(
    condition || ""
  );
  if (step === 3 && needsProfile) return `${condition?.toUpperCase()} Profile`;
  return "Contact & Coordination";
}

function renderBasicInfo(data: FormState, setData: SetFormState) {
  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
      <div className="grid grid-cols-2 gap-4">
        <AuthInput
          label="First Name"
          value={data.first_name || ""}
          onChange={(e) => setData({ ...data, first_name: e.target.value })}
          required
        />
        <AuthInput
          label="Last Name"
          value={data.last_name || ""}
          onChange={(e) => setData({ ...data, last_name: e.target.value })}
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <AuthInput
          label="Date of Birth"
          type="date"
          value={data.date_of_birth || ""}
          onChange={(e) => setData({ ...data, date_of_birth: e.target.value })}
          required
        />
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">
            Gender
          </label>
          <select
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none"
            value={data.gender || "male"}
            onChange={(e) =>
              setData({
                ...data,
                gender: e.target.value as CreatePatientDTO["gender"],
              })
            }
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>
      <AuthInput
        label="Email"
        value={data.email || ""}
        onChange={(e) => setData({ ...data, email: e.target.value })}
      />
      <AuthInput
        label="Address"
        value={data.address || ""}
        onChange={(e) => setData({ ...data, address: e.target.value })}
      />
    </div>
  );
}

function renderMedicalSelection(data: FormState, setData: SetFormState) {
  const conditions = ["HIV", "Hypertension", "Diabetes", "Asthma", "None"];
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
      <div className="space-y-1.5">
        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">
          Primary Condition
        </label>
        <select
          className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none"
          value={data.primary_condition || "none"}
          onChange={(e) =>
            setData({ ...data, primary_condition: e.target.value })
          }
        >
          {conditions.map((c) => (
            <option key={c} value={c.toLowerCase()}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="p-6 bg-blue-50/50 rounded-3xl border border-blue-100 flex items-start gap-4">
        <Stethoscope className="text-blue-600 shrink-0" size={20} />
        <div>
          <h4 className="font-bold text-blue-900 text-sm">
            Condition-Specific Tracking
          </h4>
          <p className="text-xs text-blue-700/70 mt-1 leading-relaxed">
            Selecting HIV, Hypertension, or Diabetes will allow you to provide
            detailed clinical information.
          </p>
        </div>
      </div>
    </div>
  );
}

function renderHivProfile(
  profile: Partial<HivProfile>,
  setProfile: React.Dispatch<React.SetStateAction<Partial<HivProfile>>>
) {
  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
      <div className="grid grid-cols-2 gap-4">
        <AuthInput
          label="Date of Diagnosis"
          type="date"
          value={profile.date_of_diagnosis || ""}
          onChange={(e) =>
            setProfile({ ...profile, date_of_diagnosis: e.target.value })
          }
        />
        <AuthInput
          label="ART Start Date"
          type="date"
          value={profile.art_start_date || ""}
          onChange={(e) =>
            setProfile({ ...profile, art_start_date: e.target.value })
          }
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <AuthInput
          label="Viral Load"
          type="number"
          value={profile.baseline_viral_load?.toString() || ""}
          onChange={(e) =>
            setProfile({
              ...profile,
              baseline_viral_load: Number(e.target.value),
            })
          }
        />
        <AuthInput
          label="CD4 Count"
          type="number"
          value={profile.baseline_cd4_count?.toString() || ""}
          onChange={(e) =>
            setProfile({
              ...profile,
              baseline_cd4_count: Number(e.target.value),
            })
          }
        />
      </div>
      <AuthInput
        label="Current Regimen"
        value={profile.current_art_regimen || ""}
        onChange={(e) =>
          setProfile({ ...profile, current_art_regimen: e.target.value })
        }
      />
    </div>
  );
}

function renderHypertensionProfile(
  profile: Partial<HypertensionProfile>,
  setProfile: React.Dispatch<React.SetStateAction<Partial<HypertensionProfile>>>
) {
  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
      <div className="grid grid-cols-2 gap-4">
        <AuthInput
          label="Baseline Systolic"
          type="number"
          value={profile.baseline_systolic?.toString() || ""}
          onChange={(e) =>
            setProfile({
              ...profile,
              baseline_systolic: Number(e.target.value),
            })
          }
        />
        <AuthInput
          label="Baseline Diastolic"
          type="number"
          value={profile.baseline_diastolic?.toString() || ""}
          onChange={(e) =>
            setProfile({
              ...profile,
              baseline_diastolic: Number(e.target.value),
            })
          }
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <AuthInput
          label="Target Systolic"
          type="number"
          value={profile.target_systolic?.toString() || ""}
          onChange={(e) =>
            setProfile({ ...profile, target_systolic: Number(e.target.value) })
          }
        />
        <AuthInput
          label="Target Diastolic"
          type="number"
          value={profile.target_diastolic?.toString() || ""}
          onChange={(e) =>
            setProfile({ ...profile, target_diastolic: Number(e.target.value) })
          }
        />
      </div>
    </div>
  );
}

function renderDiabetesProfile(
  profile: Partial<DiabetesProfile>,
  setProfile: React.Dispatch<React.SetStateAction<Partial<DiabetesProfile>>>
) {
  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
      <div className="grid grid-cols-2 gap-4">
        <AuthInput
          label="Baseline HbA1c (%)"
          type="number"
          step="0.1"
          value={profile.baseline_hba1c?.toString() || ""}
          onChange={(e) =>
            setProfile({ ...profile, baseline_hba1c: Number(e.target.value) })
          }
        />
        <AuthInput
          label="Target HbA1c (%)"
          type="number"
          step="0.1"
          value={profile.target_hba1c?.toString() || ""}
          onChange={(e) =>
            setProfile({ ...profile, target_hba1c: Number(e.target.value) })
          }
        />
      </div>
      <AuthInput
        label="Current Treatment"
        value={profile.current_treatment || ""}
        onChange={(e) =>
          setProfile({ ...profile, current_treatment: e.target.value })
        }
      />
    </div>
  );
}

function renderContactPreferences(data: FormState, setData: SetFormState) {
  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
      <AuthInput
        label="Phone Number"
        value={data.phone || ""}
        onChange={(e) => setData({ ...data, phone: e.target.value })}
      />
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">
            Contact Method
          </label>
          <select
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none"
            value={data.preferred_contact_method || "sms"}
            onChange={(e) =>
              setData({
                ...data,
                preferred_contact_method: e.target
                  .value as CreatePatientDTO["preferred_contact_method"],
              })
            }
          >
            <option value="sms">SMS</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="call">Voice Call</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">
            Frequency
          </label>
          <select
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none"
            value={data.monitoring_frequency || "weekly"}
            onChange={(e) =>
              setData({
                ...data,
                monitoring_frequency: e.target
                  .value as CreatePatientDTO["monitoring_frequency"],
              })
            }
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>
      </div>
      <AuthInput
        label="Patient UID (Optional)"
        value={data.patient_uid || ""}
        onChange={(e) => setData({ ...data, patient_uid: e.target.value })}
      />
    </div>
  );
}
