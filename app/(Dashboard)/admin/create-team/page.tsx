"use client";

import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Plus,
  Users as UsersIcon,
  Loader2,
  UserPlus,
  Mail,
} from "lucide-react";
import { teamsApi, Team } from "@/app/lib/api/teams";
import Button from "@/components/ui/button";
import { useAuthStore } from "@/app/stores/auth-store";
import CreateTeamModal from "@/components/teams/CreateTeamModal";
import InviteWorkerModal from "@/components/teams/InviteWorkerModal";
import AddMemberModal from "@/components/teams/add-member-modal";

interface TeamsResponse {
  data?: {
    teams?: Team[];
    total?: number;
    limit?: number;
    skip?: number;
  };
  status?: string;
  status_code?: number;
  message?: string;
}

interface TeamWithMembers extends Team {
  member_count?: number;
}

export default function CreateTeamPage() {
  const user = useAuthStore((state) => state.user);

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false); // New State
  const [activeTeam, setActiveTeam] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const { data, isLoading } = useQuery<Team[] | TeamsResponse>({
    queryKey: ["teams"],
    queryFn: teamsApi.listTeams,
  });

  const teams = useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    const response = data as TeamsResponse;
    if (response?.data?.teams && Array.isArray(response.data.teams)) {
      return response.data.teams;
    }
    return [];
  }, [data]);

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

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 animate-in fade-in duration-500">
      {/* Welcome Header */}
      <div className="bg-[#1A237E] rounded-4xl p-10 text-center text-white mb-10 relative overflow-hidden shadow-xl shadow-blue-900/10">
        <div className="absolute top-4 right-6 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
          <span className="text-[10px] uppercase tracking-wider font-bold">
            {user?.role || "Administrator"}
          </span>
        </div>
        <h1 className="text-3xl font-bold mb-2">
          Welcome,{" "}
          {user?.organization?.name || user?.first_name || "Care Admin"}!
        </h1>
        <p className="text-blue-100 opacity-80 text-sm max-w-md mx-auto">
          Manage your specialized teams and coordinate your organizational
          workforce.
        </p>
      </div>

      {teams.length === 0 ? (
        <div className="bg-white rounded-4xl border-2 border-dashed border-gray-100 p-20 text-center">
          <div className="bg-blue-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-[#1A237E]">
            <UsersIcon size={36} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Build your first team
          </h2>
          <Button onClick={() => setShowCreateModal(true)} className="px-10">
            <Plus className="mr-2" size={20} /> Create Team
          </Button>
        </div>
      ) : (
        <div className="bg-white rounded-4xl shadow-sm border border-gray-100 p-8">
          <div className="flex justify-between items-center mb-10 px-4">
            <div>
              <h3 className="font-bold text-gray-900 text-xl">Active Teams</h3>
              <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest font-bold">
                {teams.length} Specialized Groups
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="text-[#1A237E] font-bold text-sm flex items-center gap-2 hover:bg-blue-50 px-4 py-2 rounded-xl transition-colors"
            >
              <Plus size={18} /> Add New
            </button>
          </div>

          <div className="grid gap-4">
            {teams.map((team) => (
              <div
                key={team.id}
                className="flex flex-col md:flex-row md:items-center justify-between p-6 bg-gray-50/50 rounded-3xl border border-transparent hover:border-blue-100 transition-all group gap-4"
              >
                <div className="flex items-center gap-5">
                  <div className="p-3 bg-white rounded-2xl shadow-sm text-[#1A237E] group-hover:scale-110 transition-transform">
                    <UsersIcon size={22} />
                  </div>
                  <div>
                    <span className="font-bold text-gray-800 text-lg block">
                      {team.name}
                    </span>
                    <span className="text-[11px] text-[#1A237E] font-extrabold uppercase bg-blue-50 px-2 py-0.5 rounded">
                      {(team as TeamWithMembers).member_count ?? 0} Members
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* New Add Member Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-[#1A237E] text-[#1A237E] hover:bg-blue-50"
                    onClick={() => {
                      setActiveTeam({ id: team.id, name: team.name });
                      setShowAddMemberModal(true);
                    }}
                  >
                    <UserPlus size={16} className="mr-2" /> Add Member
                  </Button>

                  {/* Existing Invite Button */}
                  <Button
                    size="sm"
                    onClick={() => {
                      setActiveTeam({ id: team.id, name: team.name });
                      setShowInviteModal(true);
                    }}
                  >
                    <Mail size={16} className="mr-2" /> Invite
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      {showCreateModal && (
        <CreateTeamModal onClose={() => setShowCreateModal(false)} />
      )}

      {showInviteModal && activeTeam && (
        <InviteWorkerModal
          teamId={activeTeam.id}
          teamName={activeTeam.name}
          onClose={() => setShowInviteModal(false)}
        />
      )}

      {/* New Add Member Modal */}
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
