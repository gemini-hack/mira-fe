"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

interface QuickActionItem {
  title: string;
  description: string;
  href: string;
}

const actions: QuickActionItem[] = [
  {
    title: "Add Patients",
    description: "Register a new patient in the system",
    href: "/admin/patients/add",
  },
  {
    title: "View Resolved cases",
    description: "Review completed patient interactions",
    href: "/admin/resolved",
  },
];

export default function QuickActions() {
  return (
    <div className="bg-white border border-[#F3F4F6] rounded-3xl p-8 shadow-sm">
      <h3 className="text-xl font-bold text-[#111827] mb-6">Quick Actions</h3>

      <div className="space-y-0 border border-[#F3F4F6] rounded-xl overflow-hidden">
        {actions.map((action, index) => (
          <Link
            key={index}
            href={action.href}
            className={`flex items-center justify-between p-5 hover:bg-gray-50 transition-colors group ${
              index !== actions.length - 1 ? "border-b border-[#F3F4F6]" : ""
            }`}
          >
            <div>
              <h4 className="font-bold text-[#1A237E] text-sm group-hover:underline">
                {action.title}
              </h4>
              <p className="text-xs text-[#6B7280] mt-0.5">
                {action.description}
              </p>
            </div>
            <ChevronRight
              size={18}
              className="text-[#D1D5DB] group-hover:text-[#1A237E] transition-colors"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
