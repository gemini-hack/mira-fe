"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Users as UsersIcon,
  Loader2,
  ChevronRight,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import { teamsApi, Team } from "@/app/lib/api/teams";
import Button from "@/components/ui/button";
import { useAuthStore } from "@/app/stores/auth-store";
import CreateTeamModal from "@/components/teams/CreateTeamModal";
import InviteWorkerModal from "@/components/teams/InviteWorkerModal";
import AddMemberModal from "@/components/teams/add-member-modal";

export default function CreateTeamPage() {
  const user = useAuthStore((state) => state.user);
  const router = useRouter();
  const queryClient = useQueryClient();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [activeTeam] = useState<{
    id: string;
    name: string;
  } | null>(null);

  /**
   * Fetch teams (normalized)
   */
  const {
    data: teams = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery<Team[]>({
    queryKey: ["teams"],
    queryFn: teamsApi.listTeams,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-[#1A237E]">
        <Loader2 className="animate-spin mb-4" size={40} />
        <p className="text-sm font-bold opacity-70">
          Synchronizing workspace...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto py-10 px-4">
        <div className="bg-red-50 border-2 border-red-200 rounded-4xl p-10 text-center">
          <AlertTriangle className="mx-auto text-red-500 mb-4" size={48} />
          <h2 className="text-2xl font-bold text-red-900 mb-2">
            Failed to Load Teams
          </h2>
          <p className="text-red-600 mb-6">
            {error instanceof Error
              ? error.message
              : "An error occurred while fetching teams"}
          </p>
          <Button onClick={() => refetch()}>
            <RefreshCw size={18} className="mr-2" />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 animate-in fade-in duration-500">
      <div className="bg-[#1A237E] rounded-4xl p-10 text-center text-white mb-10 shadow-xl shadow-blue-900/10">
        <h1 className="text-3xl font-bold mb-2">
          Welcome, {user?.first_name || "Care Admin"}!
        </h1>
        <p className="text-blue-100 opacity-80 text-sm">
          Manage your specialized teams.
        </p>
      </div>

      {teams.length === 0 ? (
        <div className="bg-white rounded-4xl border-2 border-dashed border-gray-100 p-20 text-center">
          <div className="bg-blue-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-[#1A237E]">
            <UsersIcon size={36} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            No Teams Found
          </h2>
          <p className="text-gray-400 mb-8 max-w-xs mx-auto text-sm">
            You haven&apos;t created any teams yet.
          </p>
          <div className="flex flex-col items-center gap-4">
            <Button onClick={() => setShowCreateModal(true)} className="px-10">
              <Plus className="mr-2" size={20} /> Create Team
            </Button>
            <button
              onClick={() => refetch()}
              className="text-xs text-gray-400 hover:text-blue-600 flex items-center gap-1"
            >
              <RefreshCw
                size={12}
                className={isFetching ? "animate-spin" : ""}
              />
              Try Again
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-4xl shadow-sm border border-gray-100 p-8">
          <div className="flex justify-between items-center mb-10 px-4">
            <h3 className="font-bold text-gray-900 text-xl">
              Active Teams ({teams.length})
            </h3>
            <button
              onClick={() => setShowCreateModal(true)}
              className="text-[#1A237E] font-bold text-sm flex items-center gap-2"
            >
              <Plus size={18} /> Add New
            </button>
          </div>

          <div className="grid gap-4">
            {teams.map((team) => (
              <div
                key={team.id}
                onClick={() => router.push(`/admin/manage-team/${team.id}`)}
                className="flex items-center justify-between p-6 bg-gray-50/50 rounded-3xl hover:bg-white hover:shadow-md cursor-pointer transition-all group"
              >
                <div className="flex items-center gap-5">
                  <div className="p-3 bg-white rounded-2xl shadow-sm text-[#1A237E]">
                    <UsersIcon size={22} />
                  </div>
                  <div>
                    <span className="font-bold text-gray-800 text-lg block">
                      {team.name}
                    </span>
                    <span className="text-[11px] text-[#1A237E] font-extrabold uppercase bg-blue-50 px-2 py-0.5 rounded">
                      {team.member_count ?? 0} Members
                    </span>
                  </div>
                </div>
                <ChevronRight
                  size={20}
                  className="text-gray-300 group-hover:text-[#1A237E]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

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
          teamName={activeTeam.name}
          onClose={() => setShowAddMemberModal(false)}
        />
      )}
    </div>
  );
}
