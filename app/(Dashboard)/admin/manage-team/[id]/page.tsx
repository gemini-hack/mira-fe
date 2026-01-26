"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Settings,
  Users,
  UserPlus,
  Trash2,
  Save,
  Database,
  AlertTriangle,
  Loader2,
  Mail,
  Clock,
  XCircle,
} from "lucide-react";

import { teamsApi, TeamDetail } from "@/app/lib/api/teams";
import { workersApi, WorkerInvitation } from "@/app/lib/api/workers";
import Button from "@/components/ui/button";
import { toast } from "sonner";

// Modals
import AddMemberModal from "@/components/teams/add-member-modal";
import InviteWorkerModal from "@/components/teams/InviteWorkerModal";

interface TeamInvitation {
  id: string;
  email: string;
  role: string;
  team_id?: string;
  status?: string;
}

// Define the shape of the API response if it's wrapped in a data object
interface InvitationsResponse {
  data?: WorkerInvitation[];
}

export default function ManageTeamPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const queryClient = useQueryClient();

  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  const [editData, setEditData] = useState({
    name: "",
    description: "",
  });

  /* ---------------- TEAM DETAILS ---------------- */

  const { data: team, isLoading: isTeamLoading } = useQuery<TeamDetail>({
    queryKey: ["team", id],
    queryFn: async () => {
      const data = await teamsApi.getTeamDetails(id);
      if (data) {
        setEditData({
          name: data.name ?? "",
          description: data.description ?? "",
        });
      }
      return data;
    },
    refetchOnWindowFocus: false,
  });

  /* ---------------- INVITATIONS ---------------- */

  const { data: invitationsData, isLoading: isInvitesLoading } = useQuery<
    WorkerInvitation[]
  >({
    queryKey: ["team-invitations", id],
    queryFn: async () => {
      const response = await workersApi.listInvitations();

      // Type-safe check for array vs wrapped object
      if (Array.isArray(response)) {
        return response;
      }

      const wrapped = response as InvitationsResponse;
      return wrapped?.data || [];
    },
  });

  const filteredInvitations = useMemo<TeamInvitation[]>(() => {
    // Cast to unknown first if you need to safely handle unexpected types,
    // but here we rely on the queryFn always returning an array.
    const dataArray = Array.isArray(invitationsData) ? invitationsData : [];

    return dataArray
      .filter((inv) => !inv.team_id || inv.team_id === id)
      .map((inv) => ({
        id: inv.id,
        email: inv.email,
        role: inv.role,
        team_id: inv.team_id,
        status: inv.status,
      }));
  }, [invitationsData, id]);

  /* ---------------- MUTATIONS ---------------- */

  const updateTeamMutation = useMutation({
    mutationFn: (data: { name: string; description: string }) =>
      teamsApi.updateTeam(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team", id] });
      setIsEditing(false);
      toast.success("Team updated successfully");
    },
    onError: () => toast.error("Failed to update team"),
  });

  const deleteTeamMutation = useMutation({
    mutationFn: () => teamsApi.deleteTeam(id),
    onSuccess: () => {
      toast.success("Team deleted");
      router.push("/admin/create-team");
    },
    onError: () => {
      toast.error("Failed to delete team");
      setShowDeleteModal(false);
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: (userId: string) => teamsApi.removeMember(id, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team", id] });
      toast.success("Member removed");
    },
    onError: () => toast.error("Failed to remove member"),
  });

  const revokeInviteMutation = useMutation({
    mutationFn: (inviteId: string) => workersApi.revokeInvitation(inviteId),
    onSuccess: () => {
      toast.success("Invitation revoked");
      queryClient.invalidateQueries({ queryKey: ["team-invitations", id] });
    },
    onError: () => toast.error("Failed to revoke invitation"),
  });

  /* ---------------- SIDE EFFECTS ---------------- */

  useEffect(() => {
    if (team?.name) {
      document.title = `Manage | ${team.name}`;
    }
  }, [team?.name]);

  /* ---------------- LOADING ---------------- */

  if (isTeamLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="animate-spin text-[#1A237E]" size={32} />
        <p className="text-gray-400 font-medium">
          Synchronizing team configuration...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 space-y-8">
      {/* DELETE MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full">
            <div className="flex items-center gap-3 text-red-600 mb-4">
              <AlertTriangle />
              <h3 className="text-lg font-bold">Delete Team?</h3>
            </div>
            <p className="text-gray-500 mb-6">
              Are you sure you want to delete <b>{team?.name}</b>?
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </Button>
              <Button
                className="bg-red-600 text-white"
                isLoading={deleteTeamMutation.isPending}
                onClick={() => deleteTeamMutation.mutate()}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {showAddMemberModal && (
        <AddMemberModal
          teamId={id}
          teamName={team?.name ?? "Team"}
          onClose={() => {
            setShowAddMemberModal(false);
            queryClient.invalidateQueries({ queryKey: ["team", id] });
          }}
        />
      )}

      {showInviteModal && (
        <InviteWorkerModal
          teamId={id}
          teamName={team?.name ?? "Team"}
          onClose={() => {
            setShowInviteModal(false);
            queryClient.invalidateQueries({
              queryKey: ["team-invitations", id],
            });
          }}
        />
      )}

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="flex items-center text-gray-500 hover:text-[#1A237E]"
        >
          <ArrowLeft size={18} className="mr-2" />
          Back to Teams
        </button>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
            <Settings size={16} className="mr-2" />
            {isEditing ? "Cancel" : "Edit"}
          </Button>
          <Button
            variant="outline"
            className="text-red-600"
            onClick={() => setShowDeleteModal(true)}
          >
            <Trash2 size={16} />
          </Button>
        </div>
      </div>

      {/* TEAM PROFILE */}
      <div className="bg-white rounded-3xl p-8 border shadow-sm">
        {isEditing ? (
          <div className="space-y-4">
            <input
              className="w-full text-2xl font-bold p-3 bg-gray-50 rounded-xl"
              value={editData.name}
              onChange={(e) =>
                setEditData({ ...editData, name: e.target.value })
              }
            />
            <textarea
              className="w-full p-3 bg-gray-50 rounded-xl"
              value={editData.description}
              onChange={(e) =>
                setEditData({ ...editData, description: e.target.value })
              }
            />
            <Button
              isLoading={updateTeamMutation.isPending}
              onClick={() => updateTeamMutation.mutate(editData)}
            >
              <Save size={16} className="mr-2" />
              Save
            </Button>
          </div>
        ) : (
          <>
            <h1 className="text-3xl font-bold">{team?.name}</h1>
            <p className="text-gray-500 mt-2">
              {team?.description || "No description provided."}
            </p>
          </>
        )}
      </div>

      {/* MEMBERS & INVITES */}
      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl p-6 border">
          <div className="flex justify-between mb-4">
            <h3 className="font-bold flex items-center gap-2">
              <Users size={18} /> Members
            </h3>
            <Button size="sm" onClick={() => setShowAddMemberModal(true)}>
              <UserPlus size={14} className="mr-1" /> Add
            </Button>
          </div>

          {team?.members?.length ? (
            team.members.map((m) => (
              <div
                key={m.user_id}
                className="flex justify-between items-center p-3 bg-gray-50 rounded-xl mb-2"
              >
                <div>
                  <p className="font-semibold">
                    {m.first_name} {m.last_name}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">{m.role}</p>
                </div>
                <button onClick={() => removeMemberMutation.mutate(m.user_id)}>
                  <Trash2 size={14} className="text-red-500" />
                </button>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-400 italic">No members assigned.</p>
          )}
        </div>

        <div className="bg-white rounded-3xl p-6 border">
          <div className="flex justify-between mb-4">
            <h3 className="font-bold flex items-center gap-2">
              <Clock size={18} /> Pending Invitations
            </h3>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowInviteModal(true)}
            >
              <Mail size={14} className="mr-1" /> Invite
            </Button>
          </div>

          {isInvitesLoading ? (
            <Loader2 className="animate-spin text-gray-300 mx-auto" />
          ) : filteredInvitations.length ? (
            filteredInvitations.map((inv) => (
              <div
                key={inv.id}
                className="flex justify-between items-center p-3 bg-orange-50 rounded-xl mb-2"
              >
                <div>
                  <p className="font-semibold">{inv.email}</p>
                  <p className="text-xs text-orange-600 uppercase">
                    {inv.role}
                  </p>
                </div>
                <button onClick={() => revokeInviteMutation.mutate(inv.id)}>
                  <XCircle size={16} className="text-red-500" />
                </button>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-400 italic">
              No pending invitations.
            </p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border">
        <h3 className="font-bold flex items-center gap-2 mb-4">
          <Database size={18} /> Assigned Patients
        </h3>
        <p className="text-sm text-gray-400 italic text-center">
          No patients assigned to this workspace.
        </p>
      </div>
    </div>
  );
}
