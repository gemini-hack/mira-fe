"use client";

import React from "react";
import { Mail, Shield, MoreVertical } from "lucide-react";
import Button from "@/components/ui/button";

interface Worker {
  id: string;
  name: string;
  email: string;
  role: string;
  team: string;
  status: "Active" | "Pending";
}

const mockWorkers: Worker[] = [
  {
    id: "1",
    name: "Alex Rivera",
    email: "alex.r@uuth.com",
    role: "Care Coordinator",
    team: "Maternal Health",
    status: "Active",
  },
  {
    id: "2",
    name: "Sarah Johnson",
    email: "s.johnson@uuth.com",
    role: "Field Worker",
    team: "HIV Following",
    status: "Active",
  },
  {
    id: "3",
    name: "Michael Chen",
    email: "m.chen@uuth.com",
    role: "Care Coordinator",
    team: "Childhood TB",
    status: "Pending",
  },
];

export default function WorkersPage() {
  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Care Workers</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your coordination staff and team assignments.
          </p>
        </div>
        <Button className="bg-[#1A237E] hover:bg-blue-800 text-white px-6">
          Add New Worker
        </Button>
      </div>

      {/* Workers Table/List Container */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">
                Worker
              </th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">
                Team
              </th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">
                Role
              </th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">
                Status
              </th>
              <th className="px-6 py-4 text-right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {mockWorkers.map((worker) => (
              <tr
                key={worker.id}
                className="hover:bg-gray-50/50 transition-colors"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-[#1A237E] font-bold">
                      {worker.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800">
                        {worker.name}
                      </div>
                      <div className="text-xs text-gray-400 flex items-center gap-1">
                        <Mail size={12} /> {worker.email}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full font-medium">
                    {worker.team}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-600 flex items-center gap-1">
                    <Shield size={14} className="text-blue-400" />
                    {worker.role}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`text-xs font-bold px-2 py-1 rounded ${
                      worker.status === "Active"
                        ? "text-green-600 bg-green-50"
                        : "text-amber-600 bg-amber-50"
                    }`}
                  >
                    {worker.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-gray-400">
                  <button className="hover:text-gray-600">
                    <MoreVertical size={20} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
