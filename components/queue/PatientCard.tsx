"use client";

import React from "react";
import {
  CaretRightIcon as ChevronRight,
  ClockIcon,
} from "@phosphor-icons/react";

interface PatientCardProps {
  name: string;
  age: number;
  condition: string;
  priority: "High Priority" | "Moderate";
  lastContact: string;
  reason: string;
}

export default function PatientCard({
  name,
  age,
  condition,
  priority,
  lastContact,
  reason,
}: PatientCardProps) {
  const isHigh = priority === "High Priority";

  return (
    <div className="bg-white border border-gray-200 rounded-[20px] p-5 flex justify-between items-center transition-all cursor-pointer group">
      <div className="space-y-3 flex-1">
        <div className="flex items-center gap-3">
          <h4 className="font-medium text-[#111827] text-[13px]">{name}</h4>
          <span className="text-xs text-[#9CA3AF] font-medium">Age {age}</span>
          <span
            className={`px-3 py-1 rounded-full text-[10px] font-medium uppercase tracking-wider ${
              isHigh
                ? "bg-[#FEE2E2] text-[#EF4444]"
                : "bg-[#FEF3C7] text-[#D97706]"
            }`}
          >
            {priority}
          </span>
        </div>

        <p className="text-sm text-[#4B5563] font-medium">{condition}</p>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1.5 text-[11px] text-[#9CA3AF] font-medium">
            <ClockIcon size={14} weight="duotone" />
            Last contact {lastContact}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#9CA3AF] font-medium">
            {reason}
          </div>
        </div>
      </div>

      <ChevronRight
        size={20}
        weight="bold"
        className="text-[#D1D5DB] group-hover:text-[#1A237E] transition-colors"
      />
    </div>
  );
}
