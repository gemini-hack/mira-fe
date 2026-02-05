import { useQuery } from "@tanstack/react-query";
import { workersApi } from "@/app/lib/api/workers";

export function useWorkersDashboard() {
  return useQuery({
    queryKey: ["workers-dashboard-stats"],
    queryFn: workersApi.getDashboardStats,
    refetchInterval: 300000, // 5 minutes
  });
}
