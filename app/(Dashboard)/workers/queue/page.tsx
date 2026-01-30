"use client";

import React from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import {
  Phone,
  MessageSquare,
  ChevronRight,
  Activity,
  Database,
} from "lucide-react";
import Link from "next/link";

// Updated data structure to match the new screenshot
const CLINICAL_FLAGS = [
  {
    id: "PAT-4439",
    priority: "HIGH",
    vl: 45,
    ehrSync: "2024-11-20",
    status: "MIRA is currently attempting automated Call...",
    mode: "CALL",
  },
  {
    id: "PAT-8821",
    priority: "HIGH",
    vl: 1250,
    ehrSync: "2024-11-20",
    status: "MIRA is currently attempting automated SMS...",
    mode: "SMS",
  },
] as const;

function QueuePage() {
  return (
    <div className="p-6 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex justify-between items-start mb-10">
        <div>
          <h1 className="text-4xl font-bold text-[#0f172a] tracking-tight">
            Daily Priorities
          </h1>
          <p className="text-slate-500 mt-2 font-medium">
            MIRA is currently processing{" "}
            <span className="text-indigo-600 font-bold">2 clinical flags</span>
          </p>
        </div>

        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-[11px] font-bold text-slate-600 uppercase tracking-wider hover:bg-slate-50 transition-colors">
            <Database className="w-4 h-4 text-indigo-500" />
            Hospital EHR Bridge
          </button>
          <div className="px-4 py-2 border border-slate-200 rounded-xl text-center min-w-25">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Active AI
            </p>
            <div className="flex items-center justify-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
              <span className="text-xl font-bold text-slate-800">3</span>
            </div>
          </div>
        </div>
      </div>

      {/* Priorities List */}
      <div className="space-y-4">
        {CLINICAL_FLAGS.map((flag) => (
          <Link
            key={flag.id}
            href={`/workers/queue/${flag.id}`}
            aria-label={`Open ${flag.id} details`}
            className="group block"
          >
            <div className="relative flex items-center bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all border-l-[6px] border-l-red-500">
              {/* Left Info Section */}
              <div className="w-48">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-2xl font-bold text-slate-800">
                    {flag.id}
                  </h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-black bg-red-50 text-red-500 border border-red-100">
                    {flag.priority}
                  </span>
                </div>
                <div className="flex flex-col gap-1 text-[11px] font-bold text-slate-400 uppercase tracking-tight">
                  <div className="flex items-center gap-1">
                    <Activity className="w-3 h-3 text-indigo-400" />
                    VL: {flag.vl}
                  </div>
                  <div className="flex items-center gap-1">
                    <Database className="w-3 h-3" />
                    EHR SYNC: {flag.ehrSync}
                  </div>
                </div>
              </div>

              {/* AI Status Banner */}
              <div className="flex-1 mx-6">
                <div className="flex items-center gap-4 bg-indigo-50/50 border border-indigo-100/50 rounded-2xl p-4">
                  <Activity className="w-5 h-5 text-indigo-600 animate-pulse" />
                  <div>
                    <p className="text-[10px] font-black text-indigo-900 uppercase tracking-widest">
                      AI Outreach Active
                    </p>
                    <p className="text-sm text-indigo-700 font-medium">
                      {flag.status}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Section */}
              <div className="flex items-center gap-8 pr-2">
                <div className="text-right">
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">
                    Bridge Mode
                  </p>
                  <div className="flex items-center justify-end gap-2 text-slate-800 font-bold">
                    {flag.mode === "CALL" ? (
                      <Phone className="w-4 h-4" />
                    ) : (
                      <MessageSquare className="w-4 h-4" />
                    )}
                    <span className="text-sm">{flag.mode}</span>
                  </div>
                </div>
                <button className="p-3 bg-slate-50 rounded-2xl text-slate-300 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function ProtectedQueuePage() {
  return (
    <ProtectedRoute>
      <QueuePage />
    </ProtectedRoute>
  );
}
