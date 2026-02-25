"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircleIcon,
  ArchiveIcon,
  ArrowRightIcon,
} from "@phosphor-icons/react";
import { appointmentsApi } from "@/app/lib/api/appointments";
import Link from "next/link";
import { Skeleton } from "@/components/ui/Skeleton";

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
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between py-2 gap-3">
            <div className="flex items-center gap-4 flex-1">
              <Skeleton className="h-10 w-10 rounded-full shrink-0" />
              <div className="flex-1 gap-2 flex flex-col">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  /* --- Error or Empty State --- */
  if (isError || resolvedItems.length === 0) {
    return (
      <div className="text-center py-10 bg-gray-50/50 rounded-2xl border-2 border-dashed border-gray-100">
        <ArchiveIcon
          className="mx-auto text-gray-300 mb-2"
          size={32}
          weight="duotone"
        />
        <p className="text-[13px] font-medium text-gray-500">
          No resolved cases found
        </p>
        <p className="text-[10px] text-gray-400">
          Completed tasks will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {resolvedItems.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between py-3 px-4 rounded-xl gap-3 border border-transparent"
          >
            {/* Left Side: Icon and Info */}
            <div className="flex items-center gap-4 min-w-0 flex-1">
              <div className="h-10 w-10 rounded-full bg-emerald-50 shadow-sm shadow-emerald-100/50 flex items-center justify-center text-emerald-500 shrink-0">
                <CheckCircleIcon
                  size={20}
                  weight="fill"
                  className="drop-shadow-sm"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-gray-900 truncate">
                  {item.patient_name}
                </p>
                <p className="text-[13px] text-gray-500 font-medium truncate mt-0.5">
                  <span className="capitalize">
                    {item.visit_mode?.replace("_", " ")}
                  </span>{" "}
                  •{" "}
                  {item.scheduled_time
                    ? new Date(item.scheduled_time).toLocaleDateString()
                    : "Recent"}
                </p>
              </div>
            </div>

            <div className="text-right flex flex-col items-end shrink-0">
              <span className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider bg-emerald-50 px-2 py-1 rounded-md">
                Complete
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation to the full resolved page */}
      <Link
        href="/workers/resolved"
        className="w-full py-3 flex items-center justify-center gap-2 text-[13px] font-semibold text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-colors border-t border-gray-100 mt-4 pt-4 shrink-0"
      >
        VIEW ARCHIVE <ArrowRightIcon size={16} weight="bold" />
      </Link>
    </div>
  );
}
