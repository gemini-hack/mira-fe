"use client";

import React from "react";
import {
  CaretLeftIcon,
  CaretRightIcon,
  FunnelIcon,
  PlusIcon,
} from "@phosphor-icons/react";
import { format } from "date-fns";
import { Select } from "@/components/ui/select";

export type CalendarViewType = "month" | "week" | "day" | "list";

interface CalendarHeaderProps {
  currentDate: Date;
  view: CalendarViewType;
  statusFilter?: string;
  onNavigate: (direction: "prev" | "next" | "today") => void;
  onViewChange: (view: CalendarViewType) => void;
  onStatusChange?: (status: string | undefined) => void;
  onCreateClick?: () => void;
}

export default function CalendarHeader({
  currentDate,
  view,
  statusFilter,
  onNavigate,
  onViewChange,
  onStatusChange,
  onCreateClick,
}: CalendarHeaderProps) {
  // Removed unused user

  return (
    <div className="space-y-6 mb-6">
      {/* Main Header Logic */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-[22px] md:text-[28px] font-semibold text-black tracking-tight">
              {view === "week"
                ? `${format(currentDate, "dd")}-${format(
                    new Date(currentDate.getTime() + 6 * 24 * 60 * 60 * 1000),
                    "dd MMMM yyyy"
                  )}`
                : format(currentDate, "MMMM yyyy")}
            </h1>

            {/* View Pills */}
            <div className="flex items-center gap-1.5 md:gap-2 mt-1 md:mt-2 overflow-x-auto no-scrollbar pb-1">
              {(["month", "week", "day"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => onViewChange(v)}
                  className={`px-3 md:px-4 py-1.5 text-[10px] md:text-xs font-semibold rounded-lg capitalize transition-all shrink-0 ${
                    view === v
                      ? "bg-black text-white"
                      : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                  }`}
                >
                  {view === v && v === "month" && (
                    <span className="mr-1.5 inline-block w-2 md:w-3 h-2 md:h-3 rounded-full border-2 border-white/30 relative">
                      <span className="absolute inset-0.5 bg-white rounded-full" />
                    </span>
                  )}
                  {v}
                </button>
              ))}
              <div className="h-4 w-[1px] bg-gray-200 mx-0.5 md:mx-1 shrink-0" />
              <button
                onClick={() => onNavigate("today")}
                className="px-2 md:px-3 py-1.5 text-[10px] md:text-xs font-semibold text-gray-400 hover:text-gray-600 flex items-center gap-1 shrink-0"
              >
                Today{" "}
                <CaretLeftIcon className="-rotate-90" size={12} weight="bold" />
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex items-center gap-3">
              {/* View Switcher Controls */}
              <div className="flex items-center bg-gray-50 p-1 rounded-lg shrink-0">
                <button
                  onClick={() => onNavigate("prev")}
                  className="p-2 hover:bg-white border border-transparent hover:border-gray-200 rounded-lg transition-all text-gray-400 hover:text-gray-900"
                >
                  <CaretLeftIcon size={16} weight="bold" />
                </button>
                <button
                  onClick={() => onNavigate("next")}
                  className="p-2 hover:bg-white border border-transparent hover:border-gray-200 rounded-lg transition-all text-gray-400 hover:text-gray-900"
                >
                  <CaretRightIcon size={16} weight="bold" />
                </button>
              </div>

              <div className="flex-1 sm:flex-none w-40">
                <Select
                  options={[
                    { label: "All Statuses", value: "" },
                    { label: "Scheduled", value: "scheduled" },
                    { label: "Rescheduled", value: "rescheduled" },
                    { label: "Completed", value: "completed" },
                    { label: "Cancelled", value: "cancelled" },
                    { label: "No Show", value: "no_show" },
                  ]}
                  value={statusFilter || ""}
                  onChange={(val) => onStatusChange?.(val || undefined)}
                  className="w-full bg-white border border-gray-200 text-gray-700 text-[10px] md:text-xs font-semibold rounded-lg px-3 py-2 hover:border-gray-900 shadow-sm focus:ring-2 focus:ring-gray-200 transition-all cursor-pointer outline-none flex items-center justify-between"
                  icon={
                    <FunnelIcon
                      size={14}
                      weight="bold"
                      className="text-gray-400"
                    />
                  }
                />
              </div>
            </div>

            <button
              onClick={onCreateClick}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-black text-white rounded-lg text-[10px] md:text-xs font-semibold hover:opacity-90 transition-all border border-black"
            >
              <PlusIcon size={16} weight="bold" />
              Add Event
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
