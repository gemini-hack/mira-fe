"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeftIcon,
  GearIcon,
  UsersIcon,
  UserPlusIcon,
  TrashIcon,
  FloppyDiskIcon,
  DatabaseIcon,
  WarningCircleIcon,
  EnvelopeIcon,
  ClockIcon,
  XCircleIcon,
  UserIcon,
  CaretRightIcon,
  PlusIcon,
} from "@phosphor-icons/react";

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

import { Skeleton } from "@/components/ui/Skeleton";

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
        return "bg-emerald-50 text-emerald-600 border-emerald-100";
      case "iit":
        return "bg-red-50 text-red-600 border-red-100";
      case "active_defaulter":
        return "bg-amber-50 text-amber-600 border-amber-100";
      default:
        return "bg-gray-50 text-gray-500 border-gray-100";
    }
  };

  useEffect(() => {
    if (team?.name) document.title = `Manage | ${team.name}`;
  }, [team?.name]);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 space-y-10 animate-in fade-in duration-500">
      {/* MODALS */}
      {selectedPatientId && (
        <PatientDetailModal
          patientId={selectedPatientId}
          onClose={() => setSelectedPatientId(null)}
        />
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-lg p-8 max-w-md w-full border border-gray-200 animate-in zoom-in duration-200">
            <div className="flex items-center gap-3 text-red-600 mb-4">
              <WarningCircleIcon size={32} weight="duotone" />
              <h3 className="text-xl font-medium">Delete Team?</h3>
            </div>
            <p className="text-gray-500 mb-8 font-medium">
              Are you sure you want to delete <b>{team?.name}</b>? This action
              cannot be undone and all team mappings will be lost.
            </p>
            <div className="flex gap-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </Button>
              <Button
                className="bg-red-600 text-white flex-1 hover:bg-red-700"
                isLoading={deleteTeamMutation.isPending}
                onClick={() => deleteTeamMutation.mutate()}
              >
                Confirm Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {showAddMemberModal && (
        <AddMemberModal
          teamId={id}
          _teamName={team?.name ?? "Team"}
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <button
          onClick={() => router.back()}
          className="flex items-center text-[13px] font-medium text-gray-400 hover:text-black tracking-wider uppercase transition-colors group"
        >
          <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center mr-3 group-hover:bg-gray-100 transition-colors">
            <ArrowLeftIcon size={16} weight="bold" />
          </div>
          Back to Layout
        </button>

        <div className="flex gap-4">
          <Button
            variant="outline"
            className="rounded-2xl border-gray-100 hover:bg-gray-50"
            onClick={() => setIsEditing(!isEditing)}
          >
            <GearIcon size={18} weight="duotone" className="mr-2" />
            {isEditing ? "Exit Settings" : "Team Settings"}
          </Button>
          <Button
            variant="outline"
            className="rounded-2xl text-red-500 border-red-50 bg-red-100/10 hover:bg-red-50"
            onClick={() => setShowDeleteModal(true)}
          >
            <TrashIcon size={18} weight="duotone" />
          </Button>
        </div>
      </div>

      {/* Team Header */}
      {isTeamLoading ? (
        <div className="space-y-2 mb-8">
          <Skeleton className="h-8 w-1/3 rounded-lg" />
          <Skeleton className="h-5 w-2/3 rounded-md" />
        </div>
      ) : isEditing ? (
        <div className="space-y-6 max-w-2xl mb-8">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-[0.1em] ml-1">
              Display Name
            </label>
            <input
              className="w-full text-2xl font-medium p-4 bg-gray-50/50 border border-transparent focus:border-[#1A237E]/20 focus:bg-white rounded-lg outline-none transition-all"
              value={editData.name}
              onChange={(e) =>
                setEditData({ ...editData, name: e.target.value })
              }
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-[0.1em] ml-1">
              Internal Description
            </label>
            <textarea
              className="w-full p-4 bg-gray-50/50 border border-transparent focus:border-[#1A237E]/20 focus:bg-white rounded-lg outline-none min-h-[100px] transition-all resize-none font-medium text-gray-600"
              value={editData.description}
              onChange={(e) =>
                setEditData({ ...editData, description: e.target.value })
              }
            />
          </div>
          <Button
            isLoading={updateTeamMutation.isPending}
            onClick={() => updateTeamMutation.mutate(editData)}
            className="bg-[#1A237E] h-12 px-6 rounded-lg border border-indigo-950"
          >
            <FloppyDiskIcon size={18} weight="duotone" className="mr-2" /> Save
            Changes
          </Button>
        </div>
      ) : (
        <div className="mb-8">
          <h1 className="text-[28px] font-medium text-black tracking-tight">
            {team?.name}
          </h1>
          <p className="text-gray-400 text-[13px] font-medium">
            {team?.description ||
              "A dedicated healthcare workspace for specialized patient care and monitoring."}
          </p>
        </div>
      )}

      {/* STAFF MANAGEMENT SECTION */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Members Card */}
        <div className="bg-white rounded-lg p-8 border border-gray-200 flex flex-col h-full">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-lg font-medium flex items-center gap-3 text-black">
                <UsersIcon
                  size={24}
                  weight="duotone"
                  className="text-blue-500"
                />
                Clinical Members
              </h3>
              <p className="text-[13px] text-gray-400 font-medium">
                {team?.members?.length || 0} active caregivers
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => setShowAddMemberModal(true)}
              className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-none rounded-xl"
            >
              <UserPlusIcon size={16} weight="duotone" className="mr-2" /> Add
              Staff
            </Button>
          </div>

          <div className="space-y-3 flex-1 overflow-auto max-h-[400px] pr-2 custom-scrollbar">
            {isTeamLoading ? (
              [...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 bg-gray-50/50 rounded-2xl"
                >
                  <Skeleton className="w-12 h-12 rounded-2xl" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-1/3 rounded-md" />
                    <Skeleton className="h-3 w-1/4 rounded-md" />
                  </div>
                </div>
              ))
            ) : team?.members?.length ? (
              team.members.map((m) => (
                <div
                  key={m.user_id}
                  className="flex justify-between items-center p-4 bg-gray-50/50 rounded-2xl hover:bg-white transition-all border border-gray-200 group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#1A237E] font-medium text-sm border border-gray-200 group-hover:scale-110 transition-transform">
                      {m.first_name[0]}
                      {m.last_name[0]}
                    </div>
                    <div>
                      <p className="font-medium text-black leading-none mb-1">
                        {m.first_name} {m.last_name}
                      </p>
                      <span className="text-[10px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md uppercase font-black tracking-widest">
                        {m.role?.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeMemberMutation.mutate(m.user_id)}
                    className="p-2.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                  >
                    <TrashIcon size={18} weight="duotone" />
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-12 bg-gray-50/50 rounded-[24px] border border-dashed border-gray-100">
                <UsersIcon
                  size={32}
                  weight="duotone"
                  className="mx-auto text-gray-200 mb-3"
                />
                <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">
                  No Staff Assigned
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Invitations Card */}
        <div className="bg-white rounded-lg p-8 border border-gray-200 flex flex-col h-full">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-lg font-medium flex items-center gap-3 text-black">
                <EnvelopeIcon
                  size={24}
                  weight="duotone"
                  className="text-orange-500"
                />
                Pending Invites
              </h3>
              <p className="text-[13px] text-gray-400 font-medium">
                Outbound digital invitations
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowInviteModal(true)}
              className="border-orange-100 text-orange-600 hover:bg-orange-50 rounded-xl"
            >
              <PlusIcon size={16} weight="duotone" className="mr-2" /> New
              Invite
            </Button>
          </div>

          <div className="space-y-3 flex-1 overflow-auto max-h-[400px] pr-2 custom-scrollbar">
            {isInvitesLoading ? (
              [...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 bg-orange-50/20 border border-orange-100/50 rounded-2xl"
                >
                  <Skeleton className="w-10 h-10 rounded-xl" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-1/2 rounded-md" />
                    <Skeleton className="h-3 w-1/3 rounded-md" />
                  </div>
                </div>
              ))
            ) : filteredInvitations.length ? (
              filteredInvitations.map((inv) => (
                <div
                  key={inv.id}
                  className="flex justify-between items-center p-4 bg-orange-50/20 border border-orange-200 rounded-2xl group transition-all hover:bg-white"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-orange-500 border border-orange-200">
                      <ClockIcon size={20} weight="duotone" />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-gray-800 leading-none mb-1">
                        {inv.email}
                      </p>
                      <span className="text-[10px] text-orange-600 uppercase font-black tracking-widest">
                        {inv.role}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => revokeInviteMutation.mutate(inv.id)}
                    className="p-2.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                  >
                    <XCircleIcon size={20} weight="duotone" />
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-12 bg-gray-50/50 rounded-[24px] border border-dashed border-gray-100">
                <EnvelopeIcon
                  size={32}
                  weight="duotone"
                  className="mx-auto text-gray-200 mb-3"
                />
                <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">
                  No Pending Invites
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ASSIGNED PATIENTS SECTION */}
      <div className="bg-white rounded-lg p-8 border border-gray-200">
        <div className="flex justify-between items-center mb-10 px-2">
          <div>
            <h3 className="text-[20px] font-medium flex items-center gap-3 text-black">
              <DatabaseIcon
                size={26}
                weight="duotone"
                className="text-indigo-500"
              />
              Patient Cohort
            </h3>
            <p className="text-[13px] text-gray-400 font-medium mt-1">
              {assignedPatients.length} active records managed by this team
            </p>
          </div>
        </div>

        {isPatientsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="p-6 border border-gray-100 rounded-[24px] space-y-6"
              >
                <div className="flex items-start justify-between">
                  <Skeleton className="w-12 h-12 rounded-2xl" />
                  <Skeleton className="w-5 h-5 rounded-md" />
                </div>
                <div className="space-y-3">
                  <Skeleton className="h-6 w-3/4 rounded-md" />
                  <Skeleton className="h-4 w-1/2 rounded-md" />
                </div>
                <div className="flex justify-between items-center mt-auto">
                  <Skeleton className="h-6 w-20 rounded-lg" />
                  <Skeleton className="h-4 w-4 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : assignedPatients.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {assignedPatients.map((p) => (
              <div
                key={p.id}
                className="group relative flex flex-col p-6 bg-white border border-gray-200 rounded-[24px] hover:border-indigo-300 transition-all duration-300 cursor-pointer"
                onClick={() => setSelectedPatientId(p.id)}
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100 group-hover:scale-110 transition-transform duration-300">
                    <UserIcon size={24} weight="duotone" />
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (
                        confirm(`Unassign ${p.first_name} from ${team?.name}?`)
                      ) {
                        unassignPatientMutation.mutate(p.id);
                      }
                    }}
                    className="p-2 text-gray-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all group-hover:text-gray-400"
                  >
                    <XCircleIcon size={20} weight="duotone" />
                  </button>
                </div>

                <div className="mb-4">
                  <p className="font-medium text-gray-900 text-lg group-hover:text-indigo-700 transition-colors leading-tight mb-1">
                    {p.first_name} {p.last_name}
                  </p>
                  <p className="text-[10px] text-gray-400 font-mono font-medium tracking-tighter">
                    #{p.patient_uid?.toUpperCase()}
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between">
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${getStatusColor(p.status)}`}
                  >
                    {p.status.replace("_", " ")}
                  </span>
                  <div className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity">
                    <CaretRightIcon size={16} weight="bold" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-24 text-center border-2 border-dashed border-gray-200 rounded-[40px] bg-gray-50/20">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-6 border border-gray-200">
              <DatabaseIcon
                className="text-gray-200"
                size={32}
                weight="duotone"
              />
            </div>
            <h4 className="text-gray-900 font-medium text-lg mb-2">
              No Patients Assigned
            </h4>
            <p className="text-gray-400 text-sm max-w-xs mx-auto font-medium">
              Assign patients to this team from the clinical registry to track
              their progress here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
