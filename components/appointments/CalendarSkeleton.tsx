"use client";

import React from "react";
import { Skeleton } from "@/components/ui/Skeleton";

interface CalendarSkeletonProps {
  view: "month" | "week" | "day" | "list";
}

export default function CalendarSkeleton({ view }: CalendarSkeletonProps) {
  if (view === "month") {
    return (
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden animate-in fade-in duration-500">
        <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50/30">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="py-3 flex justify-center">
              <Skeleton className="h-2 w-8" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {Array.from({ length: 35 }).map((_, i) => (
            <div
              key={i}
              className="min-h-[120px] p-2 border-r border-b border-gray-50 flex flex-col gap-2"
            >
              <Skeleton className="h-4 w-4 rounded-full" />
              {i % 3 === 0 && <Skeleton className="h-6 w-full rounded-lg" />}
              {i % 5 === 0 && <Skeleton className="h-6 w-3/4 rounded-lg" />}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === "week" || view === "day") {
    const columns = view === "week" ? 7 : 1;
    return (
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden flex flex-col h-[800px] animate-in fade-in duration-500">
        {/* Header */}
        <div className="grid grid-cols-[80px_1fr] border-b border-gray-100 bg-gray-50/10">
          <div className="border-r border-gray-100" />
          <div className={`grid grid-cols-${columns}`}>
            {Array.from({ length: columns }).map((_, i) => (
              <div
                key={i}
                className="py-4 flex flex-col items-center gap-1 border-r border-gray-50 last:border-r-0"
              >
                <Skeleton className="h-2 w-12" />
              </div>
            ))}
          </div>
        </div>
        {/* Body */}
        <div className="flex-1 grid grid-cols-[80px_1fr]">
          <div className="border-r border-gray-100 flex flex-col">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="h-20 border-b border-gray-50 flex items-center justify-center"
              >
                <Skeleton className="h-2 w-8" />
              </div>
            ))}
          </div>
          <div className={`grid grid-cols-${columns} relative`}>
            {Array.from({ length: columns }).map((_, i) => (
              <div
                key={i}
                className="relative border-r border-gray-50 last:border-r-0"
              >
                {Array.from({ length: 10 }).map((_, j) => (
                  <div key={j} className="h-20 border-b border-gray-50" />
                ))}
                {i % 2 === 0 && (
                  <Skeleton className="absolute left-2 right-2 top-20 h-16 rounded-lg opacity-50" />
                )}
                {i % 3 === 0 && (
                  <Skeleton className="absolute left-2 right-2 top-[320px] h-12 rounded-lg opacity-50" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // List view skeleton
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden animate-in fade-in duration-500">
      <div className="divide-y divide-gray-50">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="px-8 py-5 flex items-center justify-between">
            <div className="flex items-center gap-8">
              <Skeleton className="h-4 w-24" />
              <div className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-2 w-20" />
                </div>
              </div>
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
