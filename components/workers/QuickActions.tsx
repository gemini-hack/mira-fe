"use client";

import React, { useState } from "react";
import { CaretRightIcon } from "@phosphor-icons/react";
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
      <div>
        <h3 className="text-[16px] font-semibold text-black mb-6">
          Quick Actions
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Add Patients Trigger */}
          <button
            onClick={() => setActiveModal("add")}
            className="flex items-center justify-between p-5 bg-white rounded-lg border border-gray-200 hover:bg-gray-50/30 transition-all group text-left"
          >
            <div>
              <h4 className="font-medium text-black text-[13px]">
                Add Patients
              </h4>
              <p className="text-[12px] text-gray-400 font-medium mt-0.5">
                Register a new patient in the system
              </p>
            </div>
            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-black group-hover:text-white transition-all">
              <CaretRightIcon size={18} weight="duotone" />
            </div>
          </button>

          {/* Resolved Cases Trigger */}
          <button
            onClick={() => setActiveModal("resolved")}
            className="flex items-center justify-between p-5 bg-white rounded-lg border border-gray-200 hover:bg-gray-50/30 transition-all group text-left"
          >
            <div>
              <h4 className="font-medium text-black text-[13px]">
                View Resolved cases
              </h4>
              <p className="text-[12px] text-gray-400 font-medium mt-0.5">
                Review completed patient interactions
              </p>
            </div>
            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-black group-hover:text-white transition-all">
              <CaretRightIcon size={18} weight="duotone" />
            </div>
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
