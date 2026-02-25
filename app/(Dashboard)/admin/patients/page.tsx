"use client";

import React, { useState, useTransition } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  PlusIcon,
  UploadSimpleIcon as UploadIcon,
  DotsThreeVerticalIcon as MoreVerticalIcon,
  TrashIcon,
  UsersThreeIcon as UsersIcon,
  MagnifyingGlassIcon as SearchIcon,
  FunnelIcon as FilterIcon,
  CaretLeftIcon,
  CaretRightIcon,
} from "@phosphor-icons/react";
import { patientsApi, Patient } from "@/app/lib/api/patients";
import Button from "@/components/ui/button";
import BatchUploadModal from "@/components/patients/batch-upload-modal";
import AddPatientModal from "@/components/patients/add-patients-modal";
import PatientDetailModal from "@/components/patients/patient-detail-modal";
import AssignTeamModal from "@/components/patients/assign-team-modal";
import { toast } from "sonner";
import { useDebounce } from "@/app/hooks/use-debounce";
import { Skeleton } from "@/components/ui/Skeleton";
import { Select } from "@/components/ui/select";

export default function ManagePatientsPage() {
  const queryClient = useQueryClient();
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Filtering & Pagination State
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 500);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [conditionFilter, setConditionFilter] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // CHANGED: Store only the ID as a string to match the Modal's expectations
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(
    null
  );
  const [patientToAssign, setPatientToAssign] = useState<Patient | null>(null);

  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: [
      "patients",
      debouncedSearch,
      statusFilter,
      conditionFilter,
      currentPage,
    ],
    queryFn: () =>
      patientsApi.listPatients(
        (currentPage - 1) * pageSize,
        pageSize,
        statusFilter || undefined,
        conditionFilter || undefined,
        debouncedSearch || undefined
      ),
    staleTime: 5 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    placeholderData: (previousData) => previousData,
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
  const totalPatients = data?.data?.total || 0;
  const totalPages = Math.ceil(totalPatients / pageSize);

  // Simplification Helpers
  const handleFilterChange = (
    setter: React.Dispatch<React.SetStateAction<string>>,
    val: string
  ) => {
    startTransition(() => {
      setter(val);
      setCurrentPage(1);
    });
  };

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 transition-opacity duration-300">
        <div>
          <h1 className="text-[28px] font-semibold text-black tracking-tight">
            Manage Patients
          </h1>
          <p className="text-gray-400 text-[13px] font-medium font-sans">
            View and organize the registry of hospital patients.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => setShowUploadModal(true)}
            className="rounded-2xl border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-medium px-5"
          >
            <UploadIcon size={18} weight="duotone" className="mr-2" /> Batch
            Upload
          </Button>
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-[#1A237E] hover:bg-[#283593] rounded-2xl transition-all active:scale-95 text-white font-medium px-6 border border-blue-900"
          >
            <PlusIcon size={18} weight="bold" className="mr-2" /> New Patient
          </Button>
        </div>
      </div>

      {/* Minimalism Filter Bar */}
      <div
        className={`flex flex-col sm:flex-row items-center justify-between gap-4 py-2 transition-opacity duration-300 ${isPending ? "opacity-50 pointer-events-none" : ""}`}
      >
        <div className="relative w-full sm:w-96">
          <SearchIcon
            className="absolute left-0 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
            weight="bold"
          />
          <input
            type="text"
            placeholder="Search by name or ID..."
            value={searchTerm}
            onChange={(e) => {
              const val = e.target.value;
              setSearchTerm(val);
              startTransition(() => {
                setCurrentPage(1);
              });
            }}
            className="w-full pl-8 pr-4 py-2 bg-transparent border-b border-gray-100 focus:border-[#1A237E] outline-none text-sm font-medium transition-all"
          />
        </div>

        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="flex items-center gap-2 min-w-[120px]">
            <FilterIcon size={16} weight="duotone" className="text-gray-400" />
            <div className="w-32">
              <Select
                options={[
                  { label: "Status: All", value: "" },
                  { label: "Active", value: "active" },
                  { label: "Inactive", value: "inactive" },
                  { label: "Archived", value: "archived" },
                ]}
                value={statusFilter}
                onChange={(val) => handleFilterChange(setStatusFilter, val)}
                className="w-full bg-transparent text-xs font-black uppercase tracking-wider text-gray-600 outline-none cursor-pointer flex items-center justify-between"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 min-w-[140px]">
            <UsersIcon size={16} weight="duotone" className="text-gray-400" />
            <div className="w-36">
              <Select
                options={[
                  { label: "Condition: All", value: "" },
                  { label: "HIV", value: "hiv" },
                  { label: "Hypertension", value: "hypertension" },
                  { label: "Diabetes", value: "diabetes" },
                ]}
                value={conditionFilter}
                onChange={(val) => handleFilterChange(setConditionFilter, val)}
                className="w-full bg-transparent text-xs font-black uppercase tracking-wider text-gray-600 outline-none cursor-pointer flex items-center justify-between"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div
        className={`bg-white rounded-lg border border-gray-200 overflow-hidden mt-2 transition-opacity duration-300 ${isPending ? "opacity-70" : ""}`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] bg-gray-50/50">
                <th className="px-8 py-5">Patient Profile</th>
                <th className="px-8 py-5">Condition</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5">Created</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading ? (
                [...Array(pageSize)].map((_, i) => (
                  <tr
                    key={`skeleton-${i}`}
                    className="border-b border-gray-50 last:border-0"
                  >
                    <td className="px-8 py-5">
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-2 w-20" />
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <Skeleton className="h-6 w-24 rounded-xl" />
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2.5">
                        <Skeleton className="w-2.5 h-2.5 rounded-full" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm font-medium text-gray-500">
                      <Skeleton className="h-4 w-24" />
                    </td>
                    <td className="px-8 py-5 text-right">
                      <Skeleton className="h-8 w-8 rounded-lg ml-auto" />
                    </td>
                  </tr>
                ))
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <p className="text-lg font-black text-gray-300 uppercase tracking-widest">
                        No patients found
                      </p>
                      <p className="text-sm text-gray-400">
                        Try adjusting your filters or search terms
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                patients.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-blue-50/30 transition-all group cursor-pointer"
                    onClick={() => setSelectedPatientId(p.id)}
                  >
                    <td className="px-8 py-5">
                      <div>
                        <p className="font-medium text-gray-900 text-sm leading-tight">
                          {p.first_name} {p.last_name}
                        </p>
                        <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">
                          ID: {p.patient_uid}
                        </p>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span
                        className={`px-3 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider border ${
                          p.primary_condition?.toLowerCase() === "hiv"
                            ? "bg-rose-50 text-rose-700 border-rose-100"
                            : p.primary_condition?.toLowerCase() ===
                                "hypertension"
                              ? "bg-amber-50 text-amber-700 border-amber-100"
                              : "bg-blue-50 text-blue-700 border-blue-100"
                        }`}
                      >
                        {p.primary_condition}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-2.5 h-2.5 rounded-full ${p.status === "active" ? "bg-green-500 animate-pulse border border-green-600" : "bg-gray-300 border border-gray-400"}`}
                        />
                        <span className="text-[10px] font-medium text-gray-600 uppercase tracking-wider">
                          {p.status.replace(/_/g, " ")}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm font-medium text-gray-500">
                      {new Date(p.created_at).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td
                      className="px-8 py-5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="relative inline-block text-left">
                        <button
                          onClick={() =>
                            setActiveMenu(activeMenu === p.id ? null : p.id)
                          }
                          className="p-2 text-gray-400 hover:text-gray-900 transition-colors"
                        >
                          <MoreVerticalIcon size={18} weight="bold" />
                        </button>

                        {activeMenu === p.id && (
                          <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-2xl z-50 py-2 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                            <button
                              className="w-full text-left px-4 py-2.5 text-[10px] font-black uppercase tracking-wider text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                              onClick={() => {
                                setPatientToAssign(p);
                                setActiveMenu(null);
                              }}
                            >
                              <UsersIcon
                                size={16}
                                weight="duotone"
                                className="text-blue-600"
                              />
                              Assign to Team
                            </button>
                            <div className="h-px bg-gray-50 my-1" />
                            <button
                              className="w-full text-left px-4 py-2.5 text-[10px] font-black uppercase tracking-wider text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors"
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
                              <TrashIcon size={16} weight="duotone" />
                              Delete Patient
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-8 py-5 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
            Showing{" "}
            <span className="text-[#1A237E] font-black">{patients.length}</span>{" "}
            of{" "}
            <span className="text-[#1A237E] font-black">{totalPatients}</span>{" "}
            Patients
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                startTransition(() =>
                  setCurrentPage((prev) => Math.max(1, prev - 1))
                )
              }
              disabled={currentPage === 1 || isLoading || isPending}
              className="p-2 rounded-xl border border-gray-200 bg-white text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-all active:scale-95"
            >
              <CaretLeftIcon size={16} weight="bold" />
            </button>

            <div className="flex items-center gap-1">
              {(() => {
                const pages: (number | string)[] = [];
                if (totalPages <= 5) {
                  for (let i = 1; i <= totalPages; i++) pages.push(i);
                } else {
                  pages.push(1);
                  if (currentPage > 3) pages.push("...");
                  const start = Math.max(2, currentPage - 1);
                  const end = Math.min(totalPages - 1, currentPage + 1);
                  for (let i = start; i <= end; i++) pages.push(i);
                  if (currentPage < totalPages - 2) pages.push("...");
                  pages.push(totalPages);
                }
                return pages.map((page, idx) =>
                  typeof page === "string" ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="w-8 h-8 flex items-center justify-center text-gray-400 text-xs"
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      onClick={() =>
                        startTransition(() => setCurrentPage(page))
                      }
                      className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${
                        currentPage === page
                          ? "bg-[#1A237E] text-white"
                          : "text-gray-500 hover:bg-gray-100"
                      }`}
                    >
                      {page}
                    </button>
                  )
                );
              })()}
            </div>

            <button
              onClick={() =>
                startTransition(() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                )
              }
              disabled={currentPage === totalPages || isLoading || isPending}
              className="p-2 rounded-xl border border-gray-200 bg-white text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-all active:scale-95"
            >
              <CaretRightIcon size={16} weight="bold" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
