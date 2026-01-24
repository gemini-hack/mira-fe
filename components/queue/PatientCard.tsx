"use client";

import React from "react";
import { ChevronRight, Clock, MessageSquareOff } from "lucide-react";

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
    <div className="bg-white border border-gray-100 rounded-[20px] p-5 flex justify-between items-center hover:shadow-md transition-shadow cursor-pointer group">
      <div className="space-y-3 flex-1">
        <div className="flex items-center gap-3">
          <h4 className="font-bold text-[#111827] text-base">{name}</h4>
          <span className="text-xs text-[#9CA3AF] font-medium">Age {age}</span>
          <span
            className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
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
            <Clock size={14} />
            Last contact {lastContact}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#9CA3AF] font-medium">
            <MessageSquareOff size={14} />
            {reason}
          </div>
        </div>
      </div>

      <ChevronRight
        size={20}
        className="text-[#D1D5DB] group-hover:text-[#1A237E] transition-colors"
      />
    </div>
  );
}
