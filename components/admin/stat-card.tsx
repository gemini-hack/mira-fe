import React from "react";
interface StatCardProps {
  label: string;
  value: string;
  icon: React.ElementType;
  color: string;
}

export default function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: StatCardProps) {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 flex items-center justify-between transition-all">
      <div>
        <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-1">
          {label}
        </p>
        <h3 className="text-2xl font-semibold text-[#1A237E]">{value}</h3>
      </div>
      <div className={`p-3 rounded-lg bg-gray-50 ${color}`}>
        <Icon size={22} weight="duotone" />
      </div>
    </div>
  );
}
