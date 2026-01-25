"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Upload, Search, Filter, MoreVertical, User } from "lucide-react";
import { patientsApi } from "@/app/lib/api/patients";
import Button from "@/components/ui/button";
import BatchUploadModal from "@/components/patients/batch-upload-modal";
import AddPatientModal from "@/components/patients/add-patients-modal";

export default function ManagePatientsPage() {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false); // State for Add Modal

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["patients"],
    queryFn: () => patientsApi.listPatients(0, 50),
  });

  const patients = data?.data?.patients || [];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Modals */}
      {showUploadModal && (
        <BatchUploadModal onClose={() => setShowUploadModal(false)} />
      )}

      {showAddModal && (
        <AddPatientModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            refetch(); // Refresh the list when a patient is added
          }}
        />
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Patients</h1>
          <p className="text-gray-500">
            View and organize the registry of hospital patients.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setShowUploadModal(true)}>
            <Upload size={18} className="mr-2" /> Batch Upload
          </Button>
          <Button onClick={() => setShowAddModal(true)}>
            {" "}
            {/* Link to State */}
            <Plus size={18} className="mr-2" /> Add New Patient
          </Button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            Total Registry
          </p>
          <p className="text-3xl font-black text-[#1A237E] mt-1">
            {data?.data?.total || 0}
          </p>
        </div>
      </div>

      {/* Patient List */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between gap-4 bg-gray-50/30">
          <div className="relative flex-1 max-w-md">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              placeholder="Search by name, ID or email..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-900/5 transition-all"
            />
          </div>
          <Button variant="outline" size="sm">
            <Filter size={16} className="mr-2" /> Filters
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] bg-gray-50/50">
                <th className="px-6 py-4">Patient Profile</th>
                <th className="px-6 py-4">Condition</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Created</th>
                <th className="px-6 py-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading
                ? Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan={5} className="px-6 py-8">
                          <div className="h-4 bg-gray-100 rounded w-full" />
                        </td>
                      </tr>
                    ))
                : patients.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-gray-50 transition-colors group"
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
                      <td className="px-6 py-4 text-right">
                        <button className="p-2 text-gray-400 hover:text-gray-900 transition-colors">
                          <MoreVertical size={18} />
                        </button>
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
