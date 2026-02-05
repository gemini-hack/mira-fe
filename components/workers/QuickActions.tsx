"use client";

import React, { useState } from "react";
import { ChevronRight } from "lucide-react";
import AddPatientModal from "../patients/add-patients-modal";
import ResolvedCasesModal from "./resolved-cases-modal";

export default function QuickActions() {
  const [activeModal, setActiveModal] = useState<"add" | "resolved" | null>(
    null
  );

  const handleSuccess = () => {
    // Refresh data if needed or just close
    setActiveModal(null);
  };

  return (
    <>
      <div className="bg-white border border-[#F3F4F6] rounded-3xl p-8 shadow-sm">
        <h3 className="text-xl font-bold text-[#111827] mb-6">Quick Actions</h3>

        <div className="space-y-0 border border-[#F3F4F6] rounded-xl overflow-hidden">
          {/* Add Patients Trigger */}
          <button
            onClick={() => setActiveModal("add")}
            className="w-full text-left flex items-center justify-between p-5 hover:bg-gray-50 transition-colors group border-b border-[#F3F4F6]"
          >
            <div>
              <h4 className="font-bold text-[#1A237E] text-sm group-hover:underline">
                Add Patients
              </h4>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Register a new patient in the system
              </p>
            </div>
            <ChevronRight
              size={18}
              className="text-[#D1D5DB] group-hover:text-[#1A237E]"
            />
          </button>

          {/* Resolved Cases Trigger */}
          <button
            onClick={() => setActiveModal("resolved")}
            className="w-full text-left flex items-center justify-between p-5 hover:bg-gray-50 transition-colors group"
          >
            <div>
              <h4 className="font-bold text-[#1A237E] text-sm group-hover:underline">
                View Resolved cases
              </h4>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Review completed patient interactions
              </p>
            </div>
            <ChevronRight
              size={18}
              className="text-[#D1D5DB] group-hover:text-[#1A237E]"
            />
          </button>
        </div>
      </div>

      {/* Modals */}
      {activeModal === "add" && (
        <AddPatientModal
          onClose={() => setActiveModal(null)}
          onSuccess={handleSuccess}
        />
      )}
      {activeModal === "resolved" && (
        <ResolvedCasesModal onClose={() => setActiveModal(null)} />
      )}
    </>
  );
}
