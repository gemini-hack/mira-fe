import { CaretRightIcon as ChevronRightIcon } from "@phosphor-icons/react";

interface StatProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  linkText?: string;
  isActive?: boolean;
  isLoading?: boolean;
}

export default function StatCard({
  title,
  value,
  icon,
  linkText,
  isActive,
  isLoading,
}: StatProps) {
  if (isLoading) {
    return (
      <div
        className={`p-6 rounded-2xl border transition-all animate-pulse ${
          isActive
            ? "bg-[#EEF2FF] border-[#C7D2FE]"
            : "bg-white border-[#F3F4F6]"
        }`}
      >
        <div className="flex justify-between items-start mb-4">
          <div className="h-3 bg-gray-200 rounded w-1/3" />
          <div className="h-4 w-6 bg-gray-200 rounded" />
        </div>

        <div className="flex items-baseline justify-between">
          <div className="h-8 bg-gray-200 rounded w-2/5" />
          <div className="h-4 bg-gray-200 rounded w-16" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`p-6 rounded-2xl border transition-all ${
        isActive ? "bg-[#EEF2FF] border-[#C7D2FE]" : "bg-white border-[#F3F4F6]"
      }`}
    >
      <div className="flex justify-between items-start mb-4">
        <span className="text-[11px] font-medium text-[#4B5563] uppercase tracking-wider">
          {title}
        </span>
        <div className={isActive ? "text-[#4338CA]" : ""}>{icon}</div>
      </div>
      <div className="flex items-baseline justify-between">
        <span className="text-[32px] font-semibold text-[#111827]">
          {value}
        </span>
        {linkText && (
          <button className="text-[10px] font-medium text-[#4338CA] flex items-center gap-1 hover:underline">
            {linkText} <ChevronRightIcon size={12} weight="bold" />
          </button>
        )}
      </div>
    </div>
  );
}
