import React from "react";

const WORKERS = [
  {
    id: 1,
    name: "Sarah Johnson",
    role: "Senior Doctor",
    patients: 12,
    status: "Active",
  },
  {
    id: 2,
    name: "Michael Abiodun",
    role: "Nurse",
    patients: 8,
    status: "Away",
  },
  {
    id: 3,
    name: "Emily Taylor",
    role: "Physiotherapist",
    patients: 15,
    status: "Active",
  },
  {
    id: 4,
    name: "David Okoro",
    role: "Junior Doctor",
    patients: 5,
    status: "Offline",
  },
  {
    id: 5,
    name: "Blessing Udoh",
    role: "Nurse",
    patients: 10,
    status: "Active",
  },
];

export default function WorkerStatusTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="bg-[#FBFBFF] text-gray-500 text-[11px] uppercase tracking-widest border-b border-gray-100">
          <tr>
            <th className="px-6 py-4 font-bold">Health Worker</th>
            <th className="px-6 py-4 font-bold">Specialization</th>
            <th className="px-6 py-4 font-bold text-center">
              Assigned Patients
            </th>
            <th className="px-6 py-4 font-bold text-right">Current Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {WORKERS.map((worker) => (
            <tr
              key={worker.id}
              className="hover:bg-gray-50/50 transition-colors group"
            >
              <td className="px-6 py-4">
                <p className="font-semibold text-[#1A237E] text-sm">
                  {worker.name}
                </p>
              </td>
              <td className="px-6 py-4 text-sm text-gray-600">{worker.role}</td>
              <td className="px-6 py-4 text-sm text-center text-gray-600 font-medium">
                {worker.patients}
              </td>
              <td className="px-6 py-4 text-right">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                    worker.status === "Active"
                      ? "bg-green-100 text-green-700"
                      : worker.status === "Away"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-gray-100 text-gray-500"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                      worker.status === "Active"
                        ? "bg-green-500"
                        : worker.status === "Away"
                          ? "bg-amber-500"
                          : "bg-gray-400"
                    }`}
                  />
                  {worker.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
