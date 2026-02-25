import React, { useEffect, useState, useCallback } from "react";
import { workersApi, Worker, ApiResponse } from "@/app/lib/api/workers";
import { Skeleton } from "@/components/ui/Skeleton";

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
  const [workers, setWorkers] = useState<WorkerWithCaseload[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [, setError] = useState<string | null>(null);

  const fetchWorkersData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      let workerList: Worker[] = [];

      const res =
        (await workersApi.listWorkers()) as unknown as ApiResponse<WorkersListData>;
      if (res?.data?.workers && Array.isArray(res.data.workers)) {
        workerList = res.data.workers.map((w) => {
          const workerWithFlag = w as WorkerWithActiveFlag;
          return {
            ...w,
            status: workerWithFlag.is_active === false ? "inactive" : "active",
          };
        });
      }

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
          } catch {
            return { ...w, patientCount: 0 };
          }
        })
      );
      setWorkers(workersWithData);
    } catch {
      setError("Could not load health workers.");
      setWorkers([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkersData();
  }, [fetchWorkersData]);

  const handleStatusToggle = async (
    workerId: string,
    currentStatus: Worker["status"]
  ) => {
    const nextIsActiveValue = currentStatus !== "active";
    const nextStatusLabel: Worker["status"] = nextIsActiveValue
      ? "active"
      : "inactive";
    try {
      setIsUpdating(workerId);
      await workersApi.updateWorkerStatus(workerId, nextIsActiveValue);
      setWorkers((prev) =>
        prev.map((w) =>
          w.id === workerId ? { ...w, status: nextStatusLabel } : w
        )
      );
    } catch {
      setError("Failed to update status.");
    } finally {
      setIsUpdating(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Table Section */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-50 text-[12px] font-medium text-gray-400">
              <th className="px-6 py-4 uppercase tracking-wider">
                Health Worker
              </th>
              <th className="px-6 py-4 uppercase tracking-wider">Role</th>
              <th className="px-6 py-4 uppercase tracking-wider">
                Assigned Patients
              </th>
              <th className="px-6 py-4 uppercase tracking-wider text-right">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {isLoading && workers.length === 0
              ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-5">
                      <div className="flex flex-col gap-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <Skeleton className="h-4 w-20" />
                    </td>
                    <td className="px-6 py-5">
                      <Skeleton className="h-4 w-24" />
                    </td>
                    <td className="px-6 py-5 text-right">
                      <Skeleton className="h-8 w-24 rounded-full ml-auto" />
                    </td>
                  </tr>
                ))
              : workers.map((worker) => (
                  <tr
                    key={worker.id}
                    className="hover:bg-indigo-50/40 transition-colors group/row"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center border border-indigo-200 shadow-sm shrink-0 text-indigo-700 font-bold text-[14px]">
                          {worker.first_name?.charAt(0)}
                          {worker.last_name?.charAt(0)}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[14px] font-semibold text-gray-900 group-hover/row:text-indigo-900 transition-colors">
                            {worker.first_name} {worker.last_name}
                          </span>
                          <span className="text-[13px] text-gray-500 font-medium">
                            {worker.email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[13px] font-semibold text-gray-600 capitalize bg-gray-50 px-2.5 py-1 rounded-md border border-gray-100">
                        {worker.role?.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[14px] font-semibold text-gray-900">
                          {worker.patientCount}
                        </span>
                        <span className="text-[13px] font-medium text-gray-500">
                          Patients
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() =>
                          handleStatusToggle(worker.id, worker.status)
                        }
                        disabled={isUpdating === worker.id}
                        className={`inline-flex items-center px-4 py-1.5 rounded-full text-[12px] font-semibold tracking-wide transition-all ${
                          worker.status === "active"
                            ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 shadow-[0_0_0_1px_rgba(16,185,129,0.1)_inset]"
                            : "bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 shadow-[0_0_0_1px_rgba(239,68,68,0.1)_inset]"
                        }`}
                      >
                        {worker.status === "active" ? (
                          <>
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
                            Active
                          </>
                        ) : (
                          <>
                            <div className="w-1.5 h-1.5 rounded-full bg-red-500 mr-1.5" />
                            Inactive
                          </>
                        )}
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
