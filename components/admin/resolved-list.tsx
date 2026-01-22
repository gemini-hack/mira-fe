import React from "react";
import { CheckCircle2 } from "lucide-react";

const RESOLVED_CASES = [
  { id: 1, patient: "Janet Wilson", time: "2h ago", doctor: "Dr. Sarah" },
  { id: 2, patient: "Robert Fox", time: "4h ago", doctor: "Nurse James" },
  { id: 3, patient: "Amaka Okafor", time: "5h ago", doctor: "Dr. Kunle" },
  { id: 4, patient: "Isabella Smith", time: "Yesterday", doctor: "Dr. Chen" },
];

export default function ResolvedCasesList() {
  return (
    <div className="space-y-4">
      {RESOLVED_CASES.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between p-3 rounded-lg border border-gray-50 bg-[#FDFDFF] hover:border-green-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="text-green-500">
              <CheckCircle2 size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1A237E]">
                {item.patient}
              </p>
              <p className="text-[11px] text-gray-400">
                Resolved by {item.doctor}
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded uppercase">
              Resolved
            </span>
            <p className="text-[10px] text-gray-400 mt-1">{item.time}</p>
          </div>
        </div>
      ))}
      <button className="w-full py-2 text-xs font-bold text-[#1A237E] hover:underline mt-2">
        View All Resolved Cases
      </button>
    </div>
  );
}
