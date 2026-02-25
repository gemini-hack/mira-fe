"use client";

import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { teamsApi, Team, TeamMember } from "@/app/lib/api/teams";
import { workersApi, ApiResponse } from "@/app/lib/api/workers";
import { UsersIcon } from "@phosphor-icons/react";
import { Skeleton } from "@/components/ui/Skeleton";
import { Select } from "@/components/ui/select";

/* -------------------- Type Definitions -------------------- */
interface CaseloadData {
  total: number;
  skip: number;
  limit: number;
  patients: unknown[];
}

interface ChartData {
  name: string;
  cases: number;
}

export default function CaseDistributionChart() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingCaseload, setIsFetchingCaseload] = useState(false);

  useEffect(() => {
    async function initTeams() {
      try {
        const allTeams = await teamsApi.listTeams();
        setTeams(allTeams);
        if (allTeams.length > 0) {
          setSelectedTeamId(allTeams[0].id);
        }
      } catch (error) {
        console.error("Error fetching teams:", error);
      } finally {
        setIsLoading(false);
      }
    }
    initTeams();
  }, []);

  useEffect(() => {
    if (!selectedTeamId) return;
    async function fetchTeamCaseloads() {
      try {
        setIsFetchingCaseload(true);
        const teamDetail = await teamsApi.getTeamDetails(selectedTeamId);
        const members: TeamMember[] = teamDetail.members || [];
        const caseloadPromises = members.map(async (member) => {
          try {
            const res = (await workersApi.getWorkerCaseload(
              member.user_id
            )) as ApiResponse<CaseloadData>;
            return {
              name: member.first_name,
              cases: res.data?.total || 0,
            };
          } catch {
            return { name: member.first_name, cases: 0 };
          }
        });
        const results = await Promise.all(caseloadPromises);
        setChartData(results);
      } catch (error) {
        console.error("Error fetching caseloads:", error);
      } finally {
        setIsFetchingCaseload(false);
      }
    }
    fetchTeamCaseloads();
  }, [selectedTeamId]);

  if (isLoading) {
    return (
      <div className="h-[350px] w-full flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-8 w-32 rounded-lg" />
        </div>
        <Skeleton className="flex-1 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-[16px] font-semibold text-gray-900 tracking-tight">
            Caseload Distribution
          </h3>
          <p className="text-[13px] text-gray-500 font-medium mt-1">
            Active patients per clinician by team
          </p>
        </div>
        <div className="relative group/select w-48">
          <Select
            options={teams.map((t) => ({ label: t.name, value: t.id }))}
            value={selectedTeamId}
            onChange={setSelectedTeamId}
            className="w-full bg-white border border-gray-200 text-gray-700 text-[13px] font-semibold rounded-xl px-4 py-2 hover:border-gray-900 shadow-sm focus:ring-2 focus:ring-gray-200 transition-all cursor-pointer outline-none"
          />
        </div>
      </div>

      <div className="flex-1 relative min-h-[300px]">
        {isFetchingCaseload && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-10 flex items-center justify-center rounded-2xl transition-all duration-300">
            <div className="flex flex-col items-center gap-3">
              <Skeleton className="w-8 h-8 rounded-full animate-spin" />
            </div>
          </div>
        )}

        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorCases" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.9} />
                  <stop offset="95%" stopColor="#818cf8" stopOpacity={0.6} />
                </linearGradient>
                <linearGradient
                  id="colorCasesHover"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={1} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.8} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E7EB"
                strokeOpacity={0.5}
              />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6B7280", fontSize: 12, fontWeight: 600 }}
                dy={12}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6B7280", fontSize: 12, fontWeight: 600 }}
                allowDecimals={false}
                dx={-8}
              />
              <Tooltip
                cursor={{ fill: "#F3F4F6", opacity: 0.4 }}
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.9)",
                  backdropFilter: "blur(8px)",
                  borderRadius: "16px",
                  border: "1px solid rgba(229, 231, 235, 0.5)",
                  boxShadow:
                    "0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01)",
                  fontSize: "13px",
                  fontWeight: "600",
                  padding: "12px 16px",
                }}
                itemStyle={{ color: "#312E81", fontWeight: "700" }}
                formatter={(value: number | string | undefined) => [
                  `${value ?? 0} Patients`,
                  "Caseload",
                ]}
              />
              <Bar
                dataKey="cases"
                fill="url(#colorCases)"
                radius={[8, 8, 8, 8]}
                barSize={32}
                activeBar={{ fill: "url(#colorCasesHover)" }}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center">
              <UsersIcon size={32} weight="duotone" className="text-gray-300" />
            </div>
            <p className="text-[14px] font-medium text-gray-500">
              No active clinicians in this team
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
