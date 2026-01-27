"use client";

import React, { useEffect, useState, useCallback } from "react";
import { teamsApi, Team, TeamMember } from "@/app/lib/api/teams";
import { workersApi, Worker, ApiResponse } from "@/app/lib/api/workers";
import { Loader2, Users, RefreshCw, AlertCircle } from "lucide-react";

/* -------------------- Type Definitions -------------------- */

interface WorkersListData {
  workers: Worker[];
  total: number;
  skip: number;
  limit: number;
}

interface CaseloadData {
  total: number;
  patients: unknown[];
  skip: number;
  limit: number;
}

interface WorkerWithCaseload extends Worker {
  patientCount: number;
}

interface WorkerWithActiveFlag extends Worker {
  is_active?: boolean;
}

export default function WorkerStatusTable() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string>("all");
  const [workers, setWorkers] = useState<WorkerWithCaseload[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 1. Initial Load: Fetch teams for the dropdown
  useEffect(() => {
    async function loadTeams() {
      try {
        const data = await teamsApi.listTeams();
        setTeams(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to load teams", err);
      }
    }
    loadTeams();
  }, []);

  // 2. Fetch Workers Logic
  const fetchWorkersData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      let workerList: Worker[] = [];

      if (selectedTeamId === "all") {
        const res =
          (await workersApi.listWorkers()) as unknown as ApiResponse<WorkersListData>;

        if (res?.data?.workers && Array.isArray(res.data.workers)) {
          workerList = res.data.workers.map((w) => {
            const workerWithFlag = w as WorkerWithActiveFlag;
            return {
              ...w,
              // Match your Type Definition: uses "inactive" instead of "in_active"
              status:
                workerWithFlag.is_active === false ? "inactive" : "active",
            };
          });
        } else if (Array.isArray(res)) {
          workerList = res;
        }
      } else {
        const teamDetail = await teamsApi.getTeamDetails(selectedTeamId);
        const members: TeamMember[] = teamDetail.members || [];

        workerList = members.map((m) => ({
          id: m.user_id,
          first_name: m.first_name,
          last_name: m.last_name,
          email: m.email,
          role: m.role,
          status: "active",
          created_at: m.joined_at,
        })) as Worker[];
      }

      // 3. Fetch individual caseloads
      const workersWithData = await Promise.all(
        workerList.map(async (w) => {
          const adminRoles = ["org_owner", "admin", "owner", "super_admin"];
          const isAdmin = adminRoles.includes(w.role?.toLowerCase() || "");

          if (isAdmin) return { ...w, patientCount: 0 };

          try {
            const res = (await workersApi.getWorkerCaseload(
              w.id
            )) as ApiResponse<CaseloadData>;
            return { ...w, patientCount: res.data?.total ?? 0 };
          } catch (err) {
            console.error(`Caseload fetch failed for ${w.id}`, err);
            return { ...w, patientCount: 0 };
          }
        })
      );

      setWorkers(workersWithData);
    } catch (err) {
      console.error("Error fetching workers:", err);
      setError("Could not load health workers. Please try again.");
      setWorkers([]);
    } finally {
      setIsLoading(false);
    }
  }, [selectedTeamId]);

  useEffect(() => {
    fetchWorkersData();
  }, [fetchWorkersData]);

  // 4. Update Status Logic
  const handleStatusToggle = async (
    workerId: string,
    currentStatus: Worker["status"]
  ) => {
    // Determine the next state
    // If current is "active", we want to set is_active to false
    const nextIsActiveValue = currentStatus !== "active";

    // Determine the UI label for the local state update
    const nextStatusLabel: Worker["status"] = nextIsActiveValue
      ? "active"
      : "inactive";

    try {
      setIsUpdating(workerId);
      setError(null);

      // Call the API with the boolean as expected by the backend
      await workersApi.updateWorkerStatus(workerId, nextIsActiveValue);

      // Update local UI state
      setWorkers((prev) =>
        prev.map((w) =>
          w.id === workerId ? { ...w, status: nextStatusLabel } : w
        )
      );
    } catch (err) {
      console.error("Failed to update status", err);
      setError(
        "Failed to update worker status. Admin permissions may be required."
      );
    } finally {
      setIsUpdating(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-2">
        <h2 className="text-lg font-bold text-[#1A237E]">Staff Overview</h2>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm">
            <Users size={16} className="text-gray-400" />
            <select
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
              className="text-sm font-medium outline-none bg-transparent text-gray-700 cursor-pointer"
            >
              <option value="all">All Organization</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={fetchWorkersData}
            disabled={isLoading}
            className="p-2 text-gray-500 hover:text-indigo-600 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-100 text-red-700 rounded-lg text-sm">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* Table Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#FBFBFF] text-gray-500 text-[11px] uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 font-bold">Health Worker</th>
                <th className="px-6 py-4 font-bold">Role</th>
                <th className="px-6 py-4 font-bold text-center">
                  Assigned Patients
                </th>
                <th className="px-6 py-4 font-bold text-right">
                  Current Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading && workers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-16 text-center">
                    <Loader2
                      className="animate-spin text-indigo-600 mx-auto"
                      size={32}
                    />
                    <p className="text-gray-400 text-sm mt-3 font-medium">
                      Fetching worker records...
                    </p>
                  </td>
                </tr>
              ) : workers.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-16 text-center text-gray-400"
                  >
                    <p className="text-sm">
                      No health workers found for this selection.
                    </p>
                  </td>
                </tr>
              ) : (
                workers.map((worker) => {
                  const isAdmin = ["org_owner", "admin"].includes(
                    worker.role?.toLowerCase() || ""
                  );

                  return (
                    <tr
                      key={worker.id}
                      className="hover:bg-gray-50/50 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-[#1A237E] text-sm">
                            {worker.first_name} {worker.last_name}
                          </span>
                          <span className="text-[10px] text-gray-400">
                            {worker.email}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 capitalize">
                        {worker.role?.replace("_", " ") || "Worker"}
                      </td>
                      <td className="px-6 py-4 text-sm text-center text-gray-600 font-medium">
                        {isAdmin ? (
                          <span className="text-gray-300">—</span>
                        ) : (
                          worker.patientCount
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() =>
                            handleStatusToggle(worker.id, worker.status)
                          }
                          disabled={isUpdating === worker.id}
                          className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase min-w-25 justify-center transition-all ${
                            worker.status === "active"
                              ? "bg-green-50 text-green-700 hover:bg-green-100 ring-1 ring-inset ring-green-600/20"
                              : "bg-red-50 text-red-700 hover:bg-red-100 ring-1 ring-inset ring-red-600/20"
                          } disabled:opacity-50 shadow-sm`}
                        >
                          {isUpdating === worker.id ? (
                            <Loader2 size={10} className="animate-spin" />
                          ) : (
                            <>
                              <span
                                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                                  worker.status === "active"
                                    ? "bg-green-500"
                                    : "bg-red-500"
                                }`}
                              />
                              {/* Format "in_active" as "Inactive" for the UI */}
                              {worker.status.replace("_", "")}
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
