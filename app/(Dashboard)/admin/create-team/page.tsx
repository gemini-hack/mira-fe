"use client";

import React, { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  PlusIcon,
  UsersIcon,
  CaretRightIcon,
  CaretLeftIcon,
  ArrowsCounterClockwiseIcon,
  WarningCircleIcon,
  MagnifyingGlassIcon,
} from "@phosphor-icons/react";
import { teamsApi, Team } from "@/app/lib/api/teams";
import Button from "@/components/ui/button";
import CreateTeamModal from "@/components/teams/CreateTeamModal";
import InviteWorkerModal from "@/components/teams/InviteWorkerModal";
import AddMemberModal from "@/components/teams/add-member-modal";
import EnhancedStatCard from "@/components/dashboard/EnhancedStatCard";
import { Skeleton } from "@/components/ui/Skeleton";

export default function CreateTeamPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [activeTeam] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Table State
  const [inputValue, setInputValue] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  /**
   * Fetch teams (normalized)
   */
  const {
    data: teams = [],
    isLoading,
    error,
    refetch,
  } = useQuery<Team[]>({
    queryKey: ["teams"],
    queryFn: teamsApi.listTeams,
  });

  const totalMembers = useMemo(
    () => teams.reduce((acc, team) => acc + (team.member_count ?? 0), 0),
    [teams]
  );

  // Filtering Logic (uses the transition-wrapped searchQuery)
  const filteredTeams = useMemo(() => {
    return teams.filter((team) =>
      team.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [teams, searchQuery]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredTeams.length / itemsPerPage);
  const paginatedTeams = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTeams.slice(start, start + itemsPerPage);
  }, [filteredTeams, currentPage]);

  if (error) {
    return (
      <div className="max-w-7xl mx-auto py-10 px-4">
        <div className="bg-red-50/50 border-2 border-dashed border-red-100 rounded-[24px] p-10 text-center">
          <WarningCircleIcon
            className="mx-auto text-red-500 mb-4"
            size={48}
            weight="duotone"
          />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Failed to Load Teams
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            {error instanceof Error
              ? error.message
              : "An error occurred while fetching teams"}
          </p>
          <Button onClick={() => refetch()} className="mx-auto">
            <ArrowsCounterClockwiseIcon
              size={18}
              weight="duotone"
              className="mr-2"
            />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-[28px] font-semibold text-black tracking-tight">
            Teams & Workers
          </h1>
          <p className="text-gray-400 text-[13px] font-medium font-sans">
            Manage your organization&apos;s specialized teams and clinical
            staff.
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => setShowCreateModal(true)}
            className="bg-[#1A237E] hover:bg-[#1A237E]/90 text-white border border-indigo-900"
          >
            <PlusIcon size={18} weight="duotone" className="mr-2" /> Create New
            Team
          </Button>
        </div>
      </div>

      {/* Stats Quick Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <EnhancedStatCard
          title="Active Teams"
          value={isLoading ? "..." : teams.length}
          subtext="Total clinical units"
          infoText="Number of active clinical teams in your organization"
          icon={<UsersIcon size={18} weight="duotone" />}
          isLoading={isLoading}
        />
        <EnhancedStatCard
          title="Total Staff"
          value={isLoading ? "..." : totalMembers}
          subtext="Registered caregivers"
          infoText="Total registered staff members across all teams"
          icon={<UsersIcon size={18} weight="duotone" />}
          isLoading={isLoading}
        />
      </div>

      {/* Main Content Area */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 px-2">
          <div>
            <h2 className="text-[18px] font-semibold text-black">
              Organization Layout
            </h2>
            <p className="text-gray-400 text-[12px] font-medium">
              Browse and manage team staff assignments
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative group">
              <MagnifyingGlassIcon
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#1A237E] transition-colors"
              />
              <input
                type="text"
                placeholder="Search teams..."
                className="pl-10 pr-4 py-2.5 bg-gray-50/50 border border-transparent focus:border-[#1A237E]/10 focus:bg-white rounded-xl outline-none text-sm font-medium w-full md:w-64 transition-all"
                value={inputValue}
                onChange={(e) => {
                  const val = e.target.value;
                  setInputValue(val);
                  startTransition(() => {
                    setSearchQuery(val);
                    setCurrentPage(1);
                  });
                }}
              />
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <div className="border-b border-gray-50 pb-4">
              <div className="grid grid-cols-4 gap-4 px-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="py-4 px-4">
                <div className="grid grid-cols-4 gap-4 items-center">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-xl" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-6 w-24 rounded-lg" />
                  <Skeleton className="h-8 w-8 rounded-full ml-auto" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredTeams.length === 0 ? (
          <div className="bg-gray-50/50 rounded-[24px] border border-dashed border-gray-100 p-20 text-center">
            <div className="bg-blue-50/50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 text-[#1A237E]">
              <UsersIcon size={32} weight="duotone" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {inputValue ? "No Matches Found" : "No Teams Found"}
            </h2>
            <p className="text-gray-400 mb-8 max-w-xs mx-auto text-sm font-medium">
              {inputValue
                ? `We couldn't find any team matching "${inputValue}". Please try another search term.`
                : "Your organization doesn't have any teams defined yet. Start by creating one."}
            </p>
            {!inputValue && (
              <Button
                onClick={() => setShowCreateModal(true)}
                className="px-8 flex mx-auto"
              >
                <PlusIcon className="mr-2" size={20} weight="duotone" /> Create
                Team
              </Button>
            )}
            {inputValue && (
              <Button
                variant="outline"
                onClick={() => {
                  setInputValue("");
                  startTransition(() => {
                    setSearchQuery("");
                  });
                }}
                className="mx-auto"
              >
                Clear Search
              </Button>
            )}
          </div>
        ) : (
          <div
            className={`overflow-x-auto transition-opacity duration-200 ${isPending ? "opacity-50 pointer-events-none" : "opacity-100"}`}
          >
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-50 bg-gray-50 text-[11px] font-semibold text-gray-400 uppercase tracking-widest px-4">
                  <th className="pb-4 pt-2 font-black pl-4">Team Unit</th>
                  <th className="pb-4 pt-2 font-black">Designation</th>
                  <th className="pb-4 pt-2 font-black">Clinical Staff</th>
                  <th className="pb-4 pt-2 font-black text-right pr-4">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50/50">
                {paginatedTeams.map((team: Team) => (
                  <tr
                    key={team.id}
                    onClick={() => router.push(`/admin/manage-team/${team.id}`)}
                    className="group hover:bg-gray-50/50 transition-colors cursor-pointer"
                  >
                    <td className="py-5 pl-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-blue-50/50 rounded-xl text-[#1A237E] flex items-center justify-center group-hover:scale-110 transition-transform">
                          <UsersIcon size={20} weight="duotone" />
                        </div>
                        <span className="font-semibold text-black group-hover:text-[#1A237E] transition-colors">
                          {team.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-5">
                      <span className="text-[13px] text-gray-400 font-medium">
                        Specialized Clinical Unit
                      </span>
                    </td>
                    <td className="py-5">
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] font-semibold text-[#1A237E] bg-blue-50/50 px-2.5 py-1 rounded-lg">
                          {team.member_count ?? 0} Caregivers
                        </span>
                      </div>
                    </td>
                    <td className="py-5 text-right pr-4">
                      <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center ml-auto group-hover:bg-[#1A237E] group-hover:text-white transition-all">
                        <CaretRightIcon size={16} weight="bold" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-50 px-2">
                <p className="text-[13px] text-gray-400 font-medium font-sans">
                  Showing{" "}
                  <span className="text-black font-semibold">
                    {(currentPage - 1) * itemsPerPage + 1}
                  </span>{" "}
                  to{" "}
                  <span className="text-black font-semibold">
                    {Math.min(currentPage * itemsPerPage, filteredTeams.length)}
                  </span>{" "}
                  of{" "}
                  <span className="text-black font-semibold">
                    {filteredTeams.length}
                  </span>{" "}
                  teams
                </p>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="p-2 border-gray-100"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    <CaretLeftIcon size={16} weight="bold" />
                  </Button>

                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`w-8 h-8 rounded-lg text-sm font-semibold transition-all ${
                        currentPage === i + 1
                          ? "bg-[#1A237E] text-white border border-indigo-900"
                          : "text-gray-400 hover:bg-gray-50"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <Button
                    variant="outline"
                    size="sm"
                    className="p-2 border-gray-100"
                    disabled={currentPage === totalPages}
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                  >
                    <CaretRightIcon size={16} weight="bold" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateTeamModal
          onClose={() => {
            setShowCreateModal(false);
            queryClient.invalidateQueries({ queryKey: ["teams"] });
          }}
        />
      )}

      {showInviteModal && activeTeam && (
        <InviteWorkerModal
          teamId={activeTeam.id}
          teamName={activeTeam.name}
          onClose={() => setShowInviteModal(false)}
        />
      )}

      {showAddMemberModal && activeTeam && (
        <AddMemberModal
          teamId={activeTeam.id}
          _teamName={activeTeam.name}
          onClose={() => setShowAddMemberModal(false)}
        />
      )}
    </div>
  );
}
