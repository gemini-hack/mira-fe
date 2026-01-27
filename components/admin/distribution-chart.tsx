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
import { Loader2, Users } from "lucide-react";

/* -------------------- Type Definitions -------------------- */

// Defined specifically to match your response body: { data: { total: number, ... } }
interface CaseloadData {
  total: number;
  skip: number;
  limit: number;
  patients: unknown[]; // Using unknown instead of any for better type safety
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

  // 1. Initial Load: Fetch all available teams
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

  // 2. Secondary Load: Fetch members and caseloads when selectedTeamId changes
  useEffect(() => {
    if (!selectedTeamId) return;

    async function fetchTeamCaseloads() {
      try {
        setIsFetchingCaseload(true);

        // Get details for the specific team (includes members)
        const teamDetail = await teamsApi.getTeamDetails(selectedTeamId);
        const members: TeamMember[] = teamDetail.members || [];

        // Fetch caseloads for each member in the team
        const caseloadPromises = members.map(async (member) => {
          try {
            // Using user_id from TeamMember to fetch caseload from workersApi
            const res = (await workersApi.getWorkerCaseload(
              member.user_id
            )) as ApiResponse<CaseloadData>;

            return {
              name: `${member.first_name} ${member.last_name.charAt(0)}.`,
              cases: res.data?.total || 0,
            };
          } catch (err) {
            console.error(`Error for member ${member.user_id}:`, err);
            return { name: member.first_name, cases: 0 };
          }
        });

        const results = await Promise.all(caseloadPromises);
        setChartData(results);
      } catch (error) {
        console.error("Error fetching team caseload distribution:", error);
      } finally {
        setIsFetchingCaseload(false);
      }
    }

    fetchTeamCaseloads();
  }, [selectedTeamId]);

  if (isLoading) {
    return (
      <div className="h-64 w-full flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Team Selection Dropdown */}
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2 text-gray-500">
          <Users size={18} />
          <span className="text-sm font-medium">Select Team:</span>
        </div>
        <select
          value={selectedTeamId}
          onChange={(e) => setSelectedTeamId(e.target.value)}
          className="bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2 outline-none transition-all"
        >
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex-1 relative min-h-62.5">
        {isFetchingCaseload && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-xl">
            <Loader2 className="animate-spin text-indigo-600" size={24} />
          </div>
        )}

        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#F3F4F6"
              />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9CA3AF", fontSize: 11 }}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9CA3AF", fontSize: 12 }}
                allowDecimals={false}
              />
              <Tooltip
                cursor={{ fill: "#F8F9FC" }}
                contentStyle={{
                  borderRadius: "12px",
                  border: "none",
                  boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                }}
                formatter={(value: number | string | undefined) => {
                  const val = typeof value === "number" ? value : 0;
                  return [`${val} Patients`, "Caseload"];
                }}
              />
              <Bar
                dataKey="cases"
                fill="#1A237E"
                radius={[6, 6, 0, 0]}
                barSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-2">
            <Users size={40} strokeWidth={1} />
            <p className="text-sm">No workers assigned to this team</p>
          </div>
        )}
      </div>
    </div>
  );
}
