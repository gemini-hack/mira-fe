"use client";

import React from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import QueueHeader from "@/components/queue/QueueHeader";
import PatientCard from "@/components/queue/PatientCard";

const MOCK_PATIENTS = [
  {
    name: "Sarah Johnson",
    age: 47,
    condition: "Hypertensive management",
    priority: "High Priority",
    lastContact: "16 days ago",
    reason: "Extended Silence",
  },
  {
    name: "Ukeme Peters",
    age: 30,
    condition: "Heart Failure monitoring",
    priority: "High Priority",
    lastContact: "14 days ago",
    reason: "Missed appointments",
  },
  {
    name: "Michael Bush",
    age: 25,
    condition: "Diabetes care",
    priority: "High Priority",
    lastContact: "10 days ago",
    reason: "Engagement concern",
  },
  {
    name: "David Edwin",
    age: 60,
    condition: "HIV Follow-up",
    priority: "High Priority",
    lastContact: "8 days ago",
    reason: "Reduced engagement",
  },
  {
    name: "Sarah Johnson",
    age: 47,
    condition: "Diabetes care",
    priority: "High Priority",
    lastContact: "9 days ago",
    reason: "Extended Silence",
  },
  {
    name: "Sarah Johnson",
    age: 47,
    condition: "HIV Follow-up",
    priority: "Moderate",
    lastContact: "7 days ago",
    reason: "Extended Silence",
  },
  {
    name: "Sarah Johnson",
    age: 47,
    condition: "Diabetes care",
    priority: "Moderate",
    lastContact: "6 days ago",
    reason: "Extended Silence",
  },
  {
    name: "Sarah Johnson",
    age: 47,
    condition: "Heart Failure monitoring",
    priority: "Moderate",
    lastContact: "5 days ago",
    reason: "Extended Silence",
  },
] as const;

function QueuePage() {
  return (
    <div className="max-w-300 mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-[28px] font-bold text-[#111827]">
            Daily Care Queue
          </h1>
          <p className="text-[#6B7280] text-sm mt-1">
            Prioritized list of patients needing attention today
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-widest">
            Queued for
          </p>
          <p className="text-sm font-bold text-[#111827]">Monday, Jan 12</p>
        </div>
      </div>

      <QueueHeader />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {MOCK_PATIENTS.map((patient, idx) => (
          <PatientCard key={idx} {...patient} />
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
