"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Loader2, Inbox, ArrowRight } from "lucide-react";
import { appointmentsApi } from "@/app/lib/api/appointments";
import Link from "next/link";

export default function ResolvedCasesList() {
  // 1. Fetch live resolved cases from the API
  const { data, isLoading, isError } = useQuery({
    queryKey: ["appointments-resolved", { limit: 5 }],
    queryFn: () => appointmentsApi.listResolved({ skip: 0, limit: 5 }),
  });

  // Extract items from the paginated response structure
  const resolvedItems = data?.items || [];

  /* --- Loading State --- */
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-10 gap-3">
        <Loader2 className="animate-spin text-blue-600" size={24} />
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
          Syncing Records...
        </p>
      </div>
    );
  }

  /* --- Error or Empty State --- */
  if (isError || resolvedItems.length === 0) {
    return (
      <div className="text-center py-10 bg-gray-50/50 rounded-2xl border-2 border-dashed border-gray-100">
        <Inbox className="mx-auto text-gray-300 mb-2" size={32} />
        <p className="text-sm font-bold text-gray-500">
          No resolved cases found
        </p>
        <p className="text-[10px] text-gray-400">
          Completed tasks will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {resolvedItems.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between p-4 rounded-xl border border-gray-100 bg-white hover:border-green-200 hover:shadow-sm transition-all group gap-3"
        >
          {/* Left Side: Icon and Info */}
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <div className="h-10 w-10 rounded-full bg-green-50 flex items-center justify-center text-green-500 shrink-0 group-hover:scale-110 transition-transform">
              <CheckCircle2 size={20} />
            </div>

            {/* min-w-0 is crucial here to allow the truncate to work within flex-1 */}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-black text-[#1A237E] truncate">
                {item.patient_name}
              </p>
              <p className="text-[11px] text-gray-400 font-medium truncate">
                {item.visit_mode?.replace("_", " ")} • Resolved by Team
              </p>
            </div>
          </div>

          {/* Right Side: Status Badge and Date */}
          <div className="text-right flex flex-col items-end shrink-0 max-w-25">
            <span className="inline-block text-[9px] font-black text-green-700 bg-green-100 px-2 py-1 rounded-md uppercase tracking-tighter leading-tight whitespace-normal text-center">
              Completed
            </span>
            <p className="text-[10px] text-gray-400 mt-2 font-bold whitespace-nowrap">
              {item.scheduled_time
                ? new Date(item.scheduled_time).toLocaleDateString()
                : "Recent"}
            </p>
          </div>
        </div>
      ))}

      {/* Navigation to the full resolved page */}
      <Link
        href="/workers/resolved"
        className="w-full py-3 flex items-center justify-center gap-2 text-xs font-black text-[#1A237E] hover:bg-gray-50 rounded-xl mt-2 transition-colors border border-transparent hover:border-gray-100"
      >
        VIEW ARCHIVE <ArrowRight size={14} />
      </Link>
    </div>
  );
}
