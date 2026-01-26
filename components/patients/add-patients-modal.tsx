"use client";

import React, { useState } from "react";
import { X, Stethoscope, ChevronRight, Save, AlertCircle } from "lucide-react";
import {
  patientsApi,
  CreatePatientDTO,
  HivProfile,
  HypertensionProfile,
  DiabetesProfile,
} from "@/app/lib/api/patients";
import Button from "@/components/ui/button";
import AuthInput from "@/components/auth/auth-input";
import { toast } from "sonner";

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

export default function AddPatientModal({
  onClose,
  onSuccess,
}: AddPatientModalProps) {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<Partial<CreatePatientDTO>>({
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

  // Condition-specific profiles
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

  const nextStep = () => setStep((s) => s + 1);
  const prevStep = () => setStep((s) => s - 1);

  const getTotalSteps = () => {
    const condition = formData.primary_condition?.toLowerCase();
    return condition === "hiv" ||
      condition === "hypertension" ||
      condition === "diabetes"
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
        ...formData,
        first_name: formData.first_name!,
        last_name: formData.last_name!,
        date_of_birth: formData.date_of_birth!,
        gender: formData.gender!,
        phone: formData.phone || "",
        email: formData.email || "",
        address: formData.address || "Not specified",
        primary_condition: formData.primary_condition || "none",
      };

      // Remove empty IDs
      if (
        !submissionData.primary_physician_id ||
        submissionData.primary_physician_id.trim() === ""
      ) {
        delete submissionData.primary_physician_id;
      }

      // Attach condition-specific profiles
      const condition = formData.primary_condition?.toLowerCase();

      if (condition === "hiv" && Object.keys(hivProfile).length > 0) {
        submissionData.hiv_profile = hivProfile;
      }

      if (
        condition === "hypertension" &&
        Object.keys(hypertensionProfile).length > 0
      ) {
        submissionData.hypertension_profile = hypertensionProfile;
      }

      if (condition === "diabetes" && Object.keys(diabetesProfile).length > 0) {
        submissionData.diabetes_profile = diabetesProfile;
      }

      await patientsApi.createPatient(submissionData);

      toast.success("Patient registered successfully");
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Registration Error:", error);

      const apiError = error as ApiErrorResponse;
      const errorMsg =
        apiError.response?.data?.detail?.[0]?.msg ||
        apiError.response?.data?.message ||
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
          {step === 1 && renderBasicInfo(formData, setFormData)}
          {step === 2 && renderMedicalSelection(formData, setFormData)}
          {step === 3 &&
            condition !== "hiv" &&
            condition !== "hypertension" &&
            condition !== "diabetes" &&
            renderContactPreferences(formData, setFormData)}
          {step === 3 &&
            condition === "hiv" &&
            renderHivProfile(hivProfile, setHivProfile)}
          {step === 3 &&
            condition === "hypertension" &&
            renderHypertensionProfile(
              hypertensionProfile,
              setHypertensionProfile
            )}
          {step === 3 &&
            condition === "diabetes" &&
            renderDiabetesProfile(diabetesProfile, setDiabetesProfile)}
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
              className="px-10 bg-green-600 hover:bg-green-700 border-none text-white"
            >
              <Save size={18} className="mr-2" /> Complete Registration
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------- Helper Functions -------------------- */

function getStepTitle(step: number, condition?: string): string {
  if (step === 1) return "Identity & Personal Details";
  if (step === 2) return "Clinical Focus";

  const needsProfile =
    condition === "hiv" ||
    condition === "hypertension" ||
    condition === "diabetes";

  if (step === 3 && needsProfile) {
    if (condition === "hiv") return "HIV Profile";
    if (condition === "hypertension") return "Hypertension Profile";
    if (condition === "diabetes") return "Diabetes Profile";
  }

  if (step === 3 && !needsProfile) return "Contact & Coordination";
  if (step === 4) return "Contact & Coordination";

  return "";
}

/* -------------------- Render Functions -------------------- */

function renderBasicInfo(
  data: Partial<CreatePatientDTO>,
  setData: React.Dispatch<React.SetStateAction<Partial<CreatePatientDTO>>>
) {
  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
      <div className="grid grid-cols-2 gap-4">
        <AuthInput
          label="First Name"
          placeholder="John"
          value={data.first_name || ""}
          onChange={(e) => setData({ ...data, first_name: e.target.value })}
          required
        />
        <AuthInput
          label="Last Name"
          placeholder="Doe"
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
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:border-[#1A237E]"
            value={data.gender || "male"}
            onChange={(e) =>
              setData({
                ...data,
                gender: e.target.value as "male" | "female" | "other",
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
        label="Email Address"
        type="email"
        placeholder="patient@example.com"
        value={data.email || ""}
        onChange={(e) => setData({ ...data, email: e.target.value })}
      />
      <AuthInput
        label="Residential Address"
        placeholder="123 Medical Way, City"
        value={data.address || ""}
        onChange={(e) => setData({ ...data, address: e.target.value })}
      />
    </div>
  );
}

function renderMedicalSelection(
  data: Partial<CreatePatientDTO>,
  setData: React.Dispatch<React.SetStateAction<Partial<CreatePatientDTO>>>
) {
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
            {data.primary_condition === "hiv" ||
            data.primary_condition === "hypertension" ||
            data.primary_condition === "diabetes"
              ? `You'll be able to provide ${data.primary_condition.toUpperCase()} clinical details in the next step.`
              : "Selecting HIV, Hypertension, or Diabetes will allow you to provide detailed clinical information."}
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
      <div className="p-4 bg-red-50 rounded-2xl border border-red-100 flex items-start gap-3">
        <AlertCircle className="text-red-600 shrink-0" size={18} />
        <p className="text-xs text-red-700">
          All fields are optional. Complete clinical data can be added later.
        </p>
      </div>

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
          label="Baseline Viral Load"
          type="number"
          placeholder="copies/mL"
          value={profile.baseline_viral_load?.toString() || ""}
          onChange={(e) =>
            setProfile({
              ...profile,
              baseline_viral_load: Number(e.target.value),
            })
          }
        />
        <AuthInput
          label="Baseline CD4 Count"
          type="number"
          placeholder="cells/μL"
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
        label="Current ART Regimen"
        placeholder="e.g., TDF/3TC/DTG"
        value={profile.current_art_regimen || ""}
        onChange={(e) =>
          setProfile({ ...profile, current_art_regimen: e.target.value })
        }
      />

      <div className="grid grid-cols-2 gap-4">
        <AuthInput
          label="Last Refill Date"
          type="date"
          value={profile.last_refill_date || ""}
          onChange={(e) =>
            setProfile({ ...profile, last_refill_date: e.target.value })
          }
        />
        <AuthInput
          label="Refill Duration (Months)"
          type="number"
          placeholder="e.g., 3"
          value={profile.refill_months?.toString() || ""}
          onChange={(e) =>
            setProfile({ ...profile, refill_months: Number(e.target.value) })
          }
        />
      </div>
    </div>
  );
}

function renderHypertensionProfile(
  profile: Partial<HypertensionProfile>,
  setProfile: React.Dispatch<React.SetStateAction<Partial<HypertensionProfile>>>
) {
  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
      <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex items-start gap-3">
        <AlertCircle className="text-blue-600 shrink-0" size={18} />
        <p className="text-xs text-blue-700">
          All fields are optional. Complete clinical data can be added later.
        </p>
      </div>

      <AuthInput
        label="Date of Diagnosis"
        type="date"
        value={profile.date_of_diagnosis || ""}
        onChange={(e) =>
          setProfile({ ...profile, date_of_diagnosis: e.target.value })
        }
      />

      <div className="grid grid-cols-2 gap-4">
        <AuthInput
          label="Baseline Systolic"
          type="number"
          placeholder="mmHg"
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
          placeholder="mmHg"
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
          placeholder="130"
          value={profile.target_systolic?.toString() || ""}
          onChange={(e) =>
            setProfile({ ...profile, target_systolic: Number(e.target.value) })
          }
        />
        <AuthInput
          label="Target Diastolic"
          type="number"
          placeholder="80"
          value={profile.target_diastolic?.toString() || ""}
          onChange={(e) =>
            setProfile({ ...profile, target_diastolic: Number(e.target.value) })
          }
        />
      </div>

      <AuthInput
        label="Current Medication"
        placeholder="e.g., Amlodipine 5mg"
        value={profile.current_medication || ""}
        onChange={(e) =>
          setProfile({ ...profile, current_medication: e.target.value })
        }
      />

      <div className="space-y-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={profile.has_diabetes || false}
            onChange={(e) =>
              setProfile({ ...profile, has_diabetes: e.target.checked })
            }
            className="w-4 h-4 rounded"
          />
          <span className="text-sm text-gray-700">Has Diabetes</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={profile.has_kidney_disease || false}
            onChange={(e) =>
              setProfile({ ...profile, has_kidney_disease: e.target.checked })
            }
            className="w-4 h-4 rounded"
          />
          <span className="text-sm text-gray-700">Has Kidney Disease</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={profile.has_heart_disease || false}
            onChange={(e) =>
              setProfile({ ...profile, has_heart_disease: e.target.checked })
            }
            className="w-4 h-4 rounded"
          />
          <span className="text-sm text-gray-700">Has Heart Disease</span>
        </label>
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
      <div className="p-4 bg-purple-50 rounded-2xl border border-purple-100 flex items-start gap-3">
        <AlertCircle className="text-purple-600 shrink-0" size={18} />
        <p className="text-xs text-purple-700">
          All fields are optional. Complete clinical data can be added later.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <AuthInput
          label="Date of Diagnosis"
          type="date"
          value={profile.date_of_diagnosis || ""}
          onChange={(e) =>
            setProfile({ ...profile, date_of_diagnosis: e.target.value })
          }
        />
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">
            Diabetes Type
          </label>
          <select
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none"
            value={profile.diabetes_type || ""}
            onChange={(e) =>
              setProfile({ ...profile, diabetes_type: e.target.value })
            }
          >
            <option value="">Select Type</option>
            <option value="type1">Type 1</option>
            <option value="type2">Type 2</option>
            <option value="gestational">Gestational</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <AuthInput
          label="Baseline HbA1c (%)"
          type="number"
          step="0.1"
          placeholder="e.g., 8.5"
          value={profile.baseline_hba1c?.toString() || ""}
          onChange={(e) =>
            setProfile({ ...profile, baseline_hba1c: Number(e.target.value) })
          }
        />
        <AuthInput
          label="Target HbA1c (%)"
          type="number"
          step="0.1"
          placeholder="7.0"
          value={profile.target_hba1c?.toString() || ""}
          onChange={(e) =>
            setProfile({ ...profile, target_hba1c: Number(e.target.value) })
          }
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <AuthInput
          label="Baseline Fasting Glucose"
          type="number"
          placeholder="mg/dL"
          value={profile.baseline_fasting_glucose?.toString() || ""}
          onChange={(e) =>
            setProfile({
              ...profile,
              baseline_fasting_glucose: Number(e.target.value),
            })
          }
        />
        <AuthInput
          label="Target Fasting Glucose"
          type="number"
          placeholder="100"
          value={profile.target_fasting_glucose?.toString() || ""}
          onChange={(e) =>
            setProfile({
              ...profile,
              target_fasting_glucose: Number(e.target.value),
            })
          }
        />
      </div>

      <AuthInput
        label="Current Treatment"
        placeholder="e.g., Metformin 1000mg"
        value={profile.current_treatment || ""}
        onChange={(e) =>
          setProfile({ ...profile, current_treatment: e.target.value })
        }
      />
    </div>
  );
}

function renderContactPreferences(
  data: Partial<CreatePatientDTO>,
  setData: React.Dispatch<React.SetStateAction<Partial<CreatePatientDTO>>>
) {
  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
      <AuthInput
        label="Phone Number"
        placeholder="+234..."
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
              setData({ ...data, preferred_contact_method: e.target.value })
            }
          >
            <option value="sms">SMS</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="call">Voice Call</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">
            Monitoring Frequency
          </label>
          <select
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none"
            value={data.monitoring_frequency || "weekly"}
            onChange={(e) =>
              setData({ ...data, monitoring_frequency: e.target.value })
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
        placeholder="HOSP-12345"
        value={data.patient_uid || ""}
        onChange={(e) => setData({ ...data, patient_uid: e.target.value })}
      />
    </div>
  );
}
