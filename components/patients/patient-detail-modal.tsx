"use client";

import React, { useState } from "react";
import { X, Save, Trash2, Activity, ShieldAlert, Edit3 } from "lucide-react";
import { Patient, patientsApi } from "@/app/lib/api/patients";
import Button from "@/components/ui/button";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface Props {
  patient: Patient;
  onClose: () => void;
}

export default function PatientDetailModal({ patient, onClose }: Props) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  // 1. Initialize formData with patient values
  const [formData, setFormData] = useState({
    first_name: patient.first_name,
    last_name: patient.last_name,
    phone: patient.phone,
    primary_condition: patient.primary_condition,
  });

  // 2. Use the mutation
  const updateMutation = useMutation({
    mutationFn: (data: Partial<Patient>) =>
      patientsApi.updatePatient(patient.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      toast.success("Patient updated successfully");
      setIsEditing(false);
    },
    onError: () => {
      toast.error("Failed to update patient");
    },
  });

  const handleSave = () => {
    if (isEditing) {
      // Execute the mutation with the current formData
      updateMutation.mutate(formData);
    } else {
      setIsEditing(true);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b flex justify-between items-center bg-gray-50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#1A237E] text-white flex items-center justify-center text-xl font-bold">
              {patient.first_name[0]}
              {patient.last_name[0]}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {patient.first_name} {patient.last_name}
              </h2>
              <p className="text-sm text-gray-500">{patient.patient_uid}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Clinical Overview / Edit Form */}
            <section className="space-y-4">
              <h3 className="font-bold flex items-center gap-2 text-[#1A237E]">
                <Activity size={18} />{" "}
                {isEditing ? "Edit Patient Info" : "Clinical Overview"}
              </h3>

              <div className="bg-gray-50 p-4 rounded-2xl space-y-4">
                {isEditing ? (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-gray-400">
                          First Name
                        </label>
                        <input
                          name="first_name"
                          value={formData.first_name}
                          onChange={handleChange}
                          className="w-full p-2 border rounded-lg text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-gray-400">
                          Last Name
                        </label>
                        <input
                          name="last_name"
                          value={formData.last_name}
                          onChange={handleChange}
                          className="w-full p-2 border rounded-lg text-sm"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-gray-400">
                        Phone
                      </label>
                      <input
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full p-2 border rounded-lg text-sm"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Primary Condition</span>
                      <span className="font-semibold uppercase text-xs bg-amber-100 px-2 py-1 rounded">
                        {patient.primary_condition}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Status</span>
                      <span className="text-green-600 font-bold capitalize">
                        {patient.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Phone</span>
                      <span className="font-medium">{patient.phone}</span>
                    </div>
                  </>
                )}
              </div>
            </section>

            {/* Risk & Allergies */}
            <section className="space-y-4">
              <h3 className="font-bold flex items-center gap-2 text-red-600">
                <ShieldAlert size={18} /> Risk & Allergies
              </h3>
              <div className="bg-red-50 p-4 rounded-2xl">
                <p className="text-sm text-red-800">
                  {patient.allergies?.length
                    ? patient.allergies.join(", ")
                    : "No known allergies"}
                </p>
              </div>
            </section>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t bg-gray-50 flex justify-end gap-3">
          {isEditing && (
            <Button variant="outline" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
          )}
          <Button
            variant="outline"
            className="text-red-600 border-red-200 hover:bg-red-50"
          >
            <Trash2 size={16} className="mr-2" /> Archive Patient
          </Button>
          <Button onClick={handleSave} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? (
              <Loader2 className="animate-spin mr-2" size={16} />
            ) : isEditing ? (
              <Save size={16} className="mr-2" />
            ) : (
              <Edit3 size={16} className="mr-2" />
            )}
            {isEditing ? "Save Changes" : "Edit Profile"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// Small helper for the loader icon if not already imported
const Loader2 = ({
  className,
  size,
}: {
  className?: string;
  size?: number;
}) => <Activity className={className} size={size} />;
