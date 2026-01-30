"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Upload, MoreVertical, User, Trash2, Users } from "lucide-react";
import { patientsApi, Patient } from "@/app/lib/api/patients";
import Button from "@/components/ui/button";
import BatchUploadModal from "@/components/patients/batch-upload-modal";
import AddPatientModal from "@/components/patients/add-patients-modal";
import PatientDetailModal from "@/components/patients/patient-detail-modal";
import AssignTeamModal from "@/components/patients/assign-team-modal";
import { toast } from "sonner";

export default function ManagePatientsPage() {
  const queryClient = useQueryClient();
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // CHANGED: Store only the ID as a string to match the Modal's expectations
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(
    null
  );
  const [patientToAssign, setPatientToAssign] = useState<Patient | null>(null);

  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["patients"],
    queryFn: () => patientsApi.listPatients(0, 50),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => patientsApi.deletePatient(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      toast.success("Patient removed from registry");
      setActiveMenu(null);
    },
  });

  const patients = data?.data?.patients || [];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* MODALS */}
      {showUploadModal && (
        <BatchUploadModal onClose={() => setShowUploadModal(false)} />
      )}

      {showAddModal && (
        <AddPatientModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => refetch()}
        />
      )}

      {/* FIXED: Pass patientId instead of patient object */}
      {selectedPatientId && (
        <PatientDetailModal
          patientId={selectedPatientId}
          onClose={() => setSelectedPatientId(null)}
        />
      )}

      {patientToAssign && (
        <AssignTeamModal
          patient={patientToAssign}
          onClose={() => setPatientToAssign(null)}
        />
      )}

      {/* Header UI */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#1A237E]">Manage Patients</h1>
          <p className="text-gray-500">
            View and organize the registry of hospital patients.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setShowUploadModal(true)}>
            <Upload size={18} className="mr-2" /> Batch Upload
          </Button>
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-[#1A237E] hover:bg-[#1A237E]/90"
          >
            <Plus size={18} className="mr-2" /> Add New Patient
          </Button>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] bg-gray-50/50">
                <th className="px-6 py-4">Patient Profile</th>
                <th className="px-6 py-4">Condition</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Created</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {!isLoading &&
                patients.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-gray-50 transition-colors group cursor-pointer"
                    // CHANGED: Set the ID instead of the whole object
                    onClick={() => setSelectedPatientId(p.id)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-[#1A237E]">
                          <User size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">
                            {p.first_name} {p.last_name}
                          </p>
                          <p className="text-xs text-gray-400">
                            {p.patient_uid}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-amber-50 text-amber-700 rounded-lg text-xs font-bold uppercase tracking-wider border border-amber-100">
                        {p.primary_condition}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-2 h-2 rounded-full ${p.status === "active" ? "bg-green-500" : "bg-gray-300"}`}
                        />
                        <span className="text-sm font-medium text-gray-600 capitalize">
                          {p.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(p.created_at).toLocaleDateString()}
                    </td>
                    <td
                      className="px-6 py-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="relative inline-block text-left">
                        <button
                          onClick={() =>
                            setActiveMenu(activeMenu === p.id ? null : p.id)
                          }
                          className="p-2 text-gray-400 hover:text-gray-900 transition-colors"
                        >
                          <MoreVertical size={18} />
                        </button>

                        {activeMenu === p.id && (
                          <div className="absolute right-0 mt-2 w-48 bg-white border rounded-xl shadow-xl z-70 py-2">
                            <button
                              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                              onClick={() => {
                                setPatientToAssign(p);
                                setActiveMenu(null);
                              }}
                            >
                              <Users size={14} /> Assign to Team
                            </button>
                            <button
                              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                              onClick={() => {
                                if (
                                  confirm(
                                    "Are you sure you want to delete this patient?"
                                  )
                                ) {
                                  deleteMutation.mutate(p.id);
                                }
                              }}
                            >
                              <Trash2 size={14} /> Delete Patient
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
