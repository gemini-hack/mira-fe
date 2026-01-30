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
  User,
} from "lucide-react";

import { teamsApi, TeamDetail } from "@/app/lib/api/teams";
import { workersApi, WorkerInvitation } from "@/app/lib/api/workers";
import Button from "@/components/ui/button";
import { toast } from "sonner";

// Modals
import AddMemberModal from "@/components/teams/add-member-modal";
import InviteWorkerModal from "@/components/teams/InviteWorkerModal";
import PatientDetailModal from "@/components/patients/patient-detail-modal";

interface TeamInvitation {
  id: string;
  email: string;
  role: string;
  team_id?: string;
  status?: string;
}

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
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(
    null
  );

  const [editData, setEditData] = useState({
    name: "",
    description: "",
  });

  /* ---------------- QUERY: TEAM DETAILS ---------------- */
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

  /* ---------------- QUERY: TEAM PATIENTS (FIXED MAPPING) ---------------- */
  const { data: patientsData, isLoading: isPatientsLoading } = useQuery({
    queryKey: ["team-patients", id],
    queryFn: () => teamsApi.listTeamPatients(id, 0, 100),
    enabled: !!id,
  });

  // Accessing 'items' from the API response structure provided
  const assignedPatients = useMemo(() => {
    return patientsData?.data?.items || [];
  }, [patientsData]);

  /* ---------------- QUERY: INVITATIONS ---------------- */
  const { data: invitationsData, isLoading: isInvitesLoading } = useQuery<
    WorkerInvitation[]
  >({
    queryKey: ["team-invitations", id],
    queryFn: async () => {
      const response = await workersApi.listInvitations();
      if (Array.isArray(response)) return response;
      const wrapped = response as InvitationsResponse;
      return wrapped?.data || [];
    },
  });

  const filteredInvitations = useMemo<TeamInvitation[]>(() => {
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

  const unassignPatientMutation = useMutation({
    mutationFn: (patientId: string) => teamsApi.unassignPatient(id, patientId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-patients", id] });
      toast.success("Patient unassigned from team");
    },
    onError: () => toast.error("Failed to unassign patient"),
  });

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

  /* ---------------- HELPERS ---------------- */

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return "bg-green-100 text-green-700 border-green-200";
      case "iit":
        return "bg-red-100 text-red-700 border-red-200";
      case "active_defaulter":
        return "bg-amber-100 text-amber-700 border-amber-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  useEffect(() => {
    if (team?.name) document.title = `Manage | ${team.name}`;
  }, [team?.name]);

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
    <div className="max-w-6xl mx-auto py-10 px-4 space-y-8">
      {/* MODALS */}
      {selectedPatientId && (
        <PatientDetailModal
          patientId={selectedPatientId}
          onClose={() => setSelectedPatientId(null)}
        />
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 text-red-600 mb-4">
              <AlertTriangle />
              <h3 className="text-lg font-bold">Delete Team?</h3>
            </div>
            <p className="text-gray-500 mb-6">
              Are you sure you want to delete <b>{team?.name}</b>? This action
              cannot be undone.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </Button>
              <Button
                className="bg-red-600 text-white flex-1"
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

      {/* HEADER NAVIGATION */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="flex items-center text-gray-500 hover:text-[#1A237E] transition-colors"
        >
          <ArrowLeft size={18} className="mr-2" />
          Back to Dashboard
        </button>

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
            <Settings size={16} className="mr-2" />
            {isEditing ? "Cancel" : "Settings"}
          </Button>
          <Button
            variant="outline"
            className="text-red-500 border-red-100 hover:bg-red-50"
            onClick={() => setShowDeleteModal(true)}
          >
            <Trash2 size={16} />
          </Button>
        </div>
      </div>

      {/* TEAM PROFILE CARD */}
      <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
        {isEditing ? (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">
                Team Name
              </label>
              <input
                className="w-full text-2xl font-bold p-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                value={editData.name}
                onChange={(e) =>
                  setEditData({ ...editData, name: e.target.value })
                }
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">
                Description
              </label>
              <textarea
                className="w-full p-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none min-h-25"
                value={editData.description}
                onChange={(e) =>
                  setEditData({ ...editData, description: e.target.value })
                }
              />
            </div>
            <Button
              isLoading={updateTeamMutation.isPending}
              onClick={() => updateTeamMutation.mutate(editData)}
              className="bg-[#1A237E]"
            >
              <Save size={16} className="mr-2" /> Save Changes
            </Button>
          </div>
        ) : (
          <>
            <h1 className="text-4xl font-extrabold text-[#1A237E] tracking-tight">
              {team?.name}
            </h1>
            <p className="text-gray-500 mt-3 text-lg leading-relaxed max-w-2xl">
              {team?.description ||
                "A dedicated healthcare workspace for specialized patient care and monitoring."}
            </p>
          </>
        )}
      </div>

      {/* STAFF MANAGEMENT SECTION */}
      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold flex items-center gap-2 text-gray-800">
              <Users size={20} className="text-blue-600" /> Members
            </h3>
            <Button
              size="sm"
              onClick={() => setShowAddMemberModal(true)}
              className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-none"
            >
              <UserPlus size={14} className="mr-1" /> Add Staff
            </Button>
          </div>
          <div className="space-y-3">
            {team?.members?.length ? (
              team.members.map((m) => (
                <div
                  key={m.user_id}
                  className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-gray-100 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#1A237E] flex items-center justify-center text-white font-bold text-sm">
                      {m.first_name[0]}
                      {m.last_name[0]}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">
                        {m.first_name} {m.last_name}
                      </p>
                      <p className="text-[10px] text-gray-400 uppercase font-extrabold tracking-widest">
                        {m.role}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeMemberMutation.mutate(m.user_id)}
                    className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-6 bg-gray-50 rounded-2xl border border-dashed">
                <p className="text-xs text-gray-400 uppercase font-bold">
                  No active members
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold flex items-center gap-2 text-gray-800">
              <Clock size={20} className="text-orange-500" /> Invitations
            </h3>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowInviteModal(true)}
              className="border-orange-100 text-orange-600 hover:bg-orange-50"
            >
              <Mail size={14} className="mr-1" /> New Invite
            </Button>
          </div>
          <div className="space-y-3">
            {isInvitesLoading ? (
              <div className="flex justify-center p-4">
                <Loader2 className="animate-spin text-gray-300" />
              </div>
            ) : filteredInvitations.length ? (
              filteredInvitations.map((inv) => (
                <div
                  key={inv.id}
                  className="flex justify-between items-center p-4 bg-orange-50/30 border border-orange-100 rounded-2xl"
                >
                  <div>
                    <p className="font-bold text-sm text-gray-800">
                      {inv.email}
                    </p>
                    <p className="text-[10px] text-orange-600 uppercase font-extrabold tracking-widest">
                      {inv.role}
                    </p>
                  </div>
                  <button
                    onClick={() => revokeInviteMutation.mutate(inv.id)}
                    className="p-2 hover:bg-white rounded-xl text-red-400 hover:text-red-600 transition-all"
                  >
                    <XCircle size={18} />
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-6 bg-orange-50/20 rounded-2xl border border-dashed border-orange-100">
                <p className="text-xs text-orange-400 uppercase font-bold">
                  No pending invites
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ASSIGNED PATIENTS SECTION */}
      <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="text-xl font-bold flex items-center gap-2 text-gray-900">
              <Database size={22} className="text-blue-600" /> Assigned Patients
            </h3>
            <p className="text-sm text-gray-400 mt-1">
              Total capacity: {assignedPatients.length} active records
            </p>
          </div>
        </div>

        {isPatientsLoading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="animate-spin text-blue-600" size={32} />
          </div>
        ) : assignedPatients.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {assignedPatients.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between p-5 bg-white rounded-2xl border border-gray-100 hover:border-blue-400 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group relative overflow-hidden"
                onClick={() => setSelectedPatientId(p.id)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 font-bold border border-blue-100">
                    <User size={24} />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 group-hover:text-blue-700 transition-colors">
                      {p.first_name} {p.last_name}
                    </p>
                    <p className="text-[10px] text-gray-400 font-mono font-bold">
                      {p.patient_uid}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase border ${getStatusColor(p.status)}`}
                  >
                    {p.status.replace("_", " ")}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (
                        confirm(`Unassign ${p.first_name} from ${team?.name}?`)
                      ) {
                        unassignPatientMutation.mutate(p.id);
                      }
                    }}
                    className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  >
                    <XCircle size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center border-2 border-dashed border-gray-100 rounded-[40px] bg-gray-50/50">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
              <Database className="text-gray-200" size={32} />
            </div>
            <h4 className="text-gray-900 font-bold">No Patients Assigned</h4>
            <p className="text-gray-400 text-sm max-w-xs mx-auto mt-2">
              Patients must be assigned to this team from the main patient
              registry to appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
