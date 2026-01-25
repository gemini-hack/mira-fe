"use client";

import React, { useState, useEffect } from "react";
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
  Plus,
  AlertTriangle,
  Loader2,
  Mail,
} from "lucide-react";
import { teamsApi, Team } from "@/app/lib/api/teams";
import Button from "@/components/ui/button";
import { toast } from "sonner";

// Import your existing modals
import AddMemberModal from "@/components/teams/add-member-modal";
import InviteWorkerModal from "@/components/teams/InviteWorkerModal";

export default function ManageTeamPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const queryClient = useQueryClient();

  // Modal States
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  const [editData, setEditData] = useState({ name: "", description: "" });

  // 1. Get Team Details
  const { data: team, isLoading } = useQuery<Team>({
    queryKey: ["team", id],
    queryFn: async () => {
      const data = await teamsApi.getTeamDetails(id);

      // Update local state for editing once data arrives
      if (data) {
        setEditData({
          name: data.name || "",
          description: data.description || "",
        });
      }
      return data;
    },
    refetchOnWindowFocus: false,
  });

  // Update Page Title dynamically
  useEffect(() => {
    if (team?.name) {
      document.title = `Manage | ${team.name}`;
    }
  }, [team?.name]);

  // 2. Update Team Mutation
  const updateMutation = useMutation({
    mutationFn: (data: { name: string; description: string }) =>
      teamsApi.updateTeam(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team", id] });
      setIsEditing(false);
      toast.success("Team updated successfully");
    },
    onError: () => {
      toast.error("Failed to update team");
    },
  });

  // 3. Delete Team Mutation
  const deleteMutation = useMutation({
    mutationFn: () => teamsApi.deleteTeam(id),
    onSuccess: () => {
      toast.success("Team deleted forever");
      router.push("/admin/create-team");
    },
    onError: () => {
      toast.error("Could not delete team");
      setShowDeleteModal(false);
    },
  });

  if (isLoading)
    return (
      <div className="flex flex-col items-center justify-center min-h-100 space-y-4">
        <Loader2 className="animate-spin text-[#1A237E]" size={32} />
        <div className="text-gray-400 font-medium">
          Synchronizing team configuration...
        </div>
      </div>
    );

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 space-y-8 animate-in fade-in duration-500">
      {/* --- MODALS --- */}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-4 text-red-600 mb-4">
              <div className="p-3 bg-red-50 rounded-2xl">
                <AlertTriangle size={28} />
              </div>
              <h3 className="text-xl font-bold">Delete Team?</h3>
            </div>
            <p className="text-gray-500 mb-8 leading-relaxed">
              Are you sure you want to delete{" "}
              <span className="font-bold text-gray-800">{team?.name}</span>?
              This will unassign all members and patients. This action cannot be
              undone.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleteMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700 border-none text-white"
                onClick={() => deleteMutation.mutate()}
                isLoading={deleteMutation.isPending}
              >
                Delete Team
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {showAddMemberModal && (
        <AddMemberModal
          teamId={id}
          teamName={team?.name || "Team"}
          onClose={() => {
            setShowAddMemberModal(false);
            queryClient.invalidateQueries({ queryKey: ["team", id] });
          }}
        />
      )}

      {/* Invite Worker Modal */}
      {showInviteModal && (
        <InviteWorkerModal
          teamId={id}
          teamName={team?.name || "Team"}
          onClose={() => setShowInviteModal(false)}
        />
      )}

      {/* --- HEADER --- */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="flex items-center text-gray-500 hover:text-[#1A237E] transition-colors font-medium group"
        >
          <ArrowLeft
            size={20}
            className="mr-2 group-hover:-translate-x-1 transition-transform"
          />
          Back to Teams
        </button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
            <Settings size={18} className="mr-2" />
            {isEditing ? "Cancel" : "Edit Settings"}
          </Button>
          <Button
            variant="outline"
            className="text-red-600 border-red-100 hover:bg-red-50"
            onClick={() => setShowDeleteModal(true)}
          >
            <Trash2 size={18} />
          </Button>
        </div>
      </div>

      {/* --- TEAM PROFILE SECTION --- */}
      <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm shadow-blue-900/5">
        {isEditing ? (
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                Team Name
              </label>
              <input
                className="text-2xl font-bold w-full p-3 bg-gray-50 rounded-xl border border-transparent focus:border-[#1A237E] focus:bg-white outline-none transition-all"
                value={editData.name}
                onChange={(e) =>
                  setEditData({ ...editData, name: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                Description
              </label>
              <textarea
                className="w-full text-gray-500 p-3 bg-gray-50 rounded-xl border border-transparent focus:border-[#1A237E] focus:bg-white outline-none transition-all min-h-30"
                value={editData.description}
                onChange={(e) =>
                  setEditData({ ...editData, description: e.target.value })
                }
              />
            </div>
            <Button
              onClick={() => updateMutation.mutate(editData)}
              isLoading={updateMutation.isPending}
              className="px-8"
            >
              <Save size={18} className="mr-2" /> Save Changes
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-50 text-[#1A237E] rounded-lg">
                <Users size={20} />
              </div>
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-[0.2em]">
                Active Workspace
              </span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {team?.name}
            </h1>
            <p className="text-gray-500 max-w-2xl leading-relaxed">
              {team?.description || "No description provided for this team."}
            </p>
          </>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* --- MEMBERS MANAGEMENT --- */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg flex items-center gap-2 text-gray-800">
              <Users size={20} className="text-blue-600" /> Team Members
            </h3>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="rounded-xl border-blue-100 text-blue-600"
                onClick={() => setShowInviteModal(true)}
              >
                <Mail size={16} className="mr-2" /> Invite
              </Button>
              <Button
                size="sm"
                className="rounded-xl"
                onClick={() => setShowAddMemberModal(true)}
              >
                <UserPlus size={16} className="mr-2" /> Add
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            {/* Logic for rendering existing members would go here */}
            <div className="p-8 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 text-center">
              <p className="text-sm text-gray-400 italic">
                No members currently assigned to this team.
              </p>
            </div>
          </div>
        </div>

        {/* --- PATIENTS MANAGEMENT --- */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg flex items-center gap-2 text-gray-800">
              <Database size={20} className="text-green-600" /> Assigned
              Patients
            </h3>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="rounded-xl">
                Bulk
              </Button>
              <Button size="sm" className="rounded-xl">
                <Plus size={16} />
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="p-8 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 text-center">
              <p className="text-sm text-gray-400 italic">
                No patients assigned to this team workspace.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
