"use client";

import React, { useState } from "react";
import { X, Stethoscope, ChevronRight, Save } from "lucide-react";
import { patientsApi, CreatePatientDTO } from "@/app/lib/api/patients";
import Button from "@/components/ui/button";
import AuthInput from "@/components/auth/auth-input";
import { toast } from "sonner";

interface AddPatientModalProps {
  onClose: () => void;
  onSuccess: () => void;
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
    primary_condition: "none",
    monitoring_frequency: "weekly",
    preferred_contact_method: "sms",
    patient_uid: "",
    phone: "",
    primary_physician_id: "",
    hiv_profile: undefined,
    hypertension_profile: undefined,
    diabetes_profile: undefined,
  });

  const nextStep = () => setStep((s) => s + 1);
  const prevStep = () => setStep((s) => s - 1);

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
      await patientsApi.createPatient(formData as CreatePatientDTO);
      toast.success("Patient registered successfully");
      onSuccess();
      onClose();
    } catch {
      toast.error("Failed to create patient record");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-[2.5rem] max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Add New Patient
            </h2>
            <p className="text-sm text-gray-500 font-medium mt-1">
              Step {step} of 3: {getStepTitle(step)}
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
          {step === 3 && renderContactPreferences(formData, setFormData)}
        </div>

        <div className="p-8 border-t border-gray-100 flex justify-between items-center bg-white">
          <Button variant="outline" onClick={step === 1 ? onClose : prevStep}>
            {step === 1 ? "Cancel" : "Back"}
          </Button>

          {step < 3 ? (
            <Button onClick={nextStep} className="px-8">
              Next Step <ChevronRight size={18} className="ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              isLoading={isSubmitting}
              className="px-10 bg-green-600 hover:bg-green-700 border-none"
            >
              <Save size={18} className="mr-2" /> Complete Registration
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------- Sub-Renderers -------------------- */

function getStepTitle(step: number) {
  switch (step) {
    case 1:
      return "Identity & Personal Details";
    case 2:
      return "Clinical Focus";
    case 3:
      return "Contact & Coordination";
    default:
      return "";
  }
}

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
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:border-[#1A237E] appearance-none cursor-pointer"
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
        label="Patient UID"
        placeholder="HOSP-12345"
        value={data.patient_uid || ""}
        onChange={(e) => setData({ ...data, patient_uid: e.target.value })}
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
          className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:border-[#1A237E] appearance-none cursor-pointer"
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

      <div className="p-6 bg-blue-50/50 rounded-3xl border border-blue-100">
        <div className="flex items-center gap-3 mb-4">
          <Stethoscope className="text-blue-600" size={20} />
          <h4 className="font-bold text-blue-900 text-sm">
            Condition-Specific Profiles
          </h4>
        </div>
        <p className="text-xs text-blue-700/70 mb-4 leading-relaxed">
          The profiles will be initialized based on the primary condition. You
          can refine these details in the patient&apos;s full profile later.
        </p>
      </div>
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
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:border-[#1A237E] appearance-none cursor-pointer"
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
            <option value="email">Email</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">
            Frequency
          </label>
          <select
            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:border-[#1A237E] appearance-none cursor-pointer"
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
        label="Primary Physician ID (Optional)"
        placeholder="UUID..."
        value={data.primary_physician_id || ""}
        onChange={(e) =>
          setData({ ...data, primary_physician_id: e.target.value })
        }
      />
    </div>
  );
}
