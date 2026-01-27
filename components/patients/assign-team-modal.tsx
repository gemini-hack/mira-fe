"use client";

import React from "react";
import { X, Users, CheckCircle2, Loader2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { teamsApi } from "@/app/lib/api/teams";
import { Patient } from "@/app/lib/api/patients";
import Button from "@/components/ui/button";
import { toast } from "sonner";

interface Props {
  patient: Patient;
  onClose: () => void;
}

export default function AssignTeamModal({ patient, onClose }: Props) {
  const queryClient = useQueryClient();

  // Fetch all available teams
  const { data: teams, isLoading } = useQuery({
    queryKey: ["teams"],
    queryFn: () => teamsApi.listTeams(),
  });

  // Mutation to assign patient to team
  const assignMutation = useMutation({
    mutationFn: (teamId: string) => teamsApi.assignPatient(teamId, patient.id),
    onSuccess: (_, teamId) => {
      const teamName = teams?.find((t) => t.id === teamId)?.name || "the team";
      toast.success(`${patient.first_name} assigned to ${teamName}`);
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      onClose();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to assign patient to team");
    },
  });

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Assign Team</h2>
            <p className="text-sm text-gray-500">
              Assign{" "}
              <span className="font-semibold text-gray-700">
                {patient.first_name}
              </span>{" "}
              to a clinical team.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Team List */}
        <div className="p-4 max-h-100 overflow-y-auto">
          {isLoading ? (
            <div className="flex flex-col items-center py-12 text-gray-400">
              <Loader2 className="animate-spin mb-2" size={32} />
              <p>Loading teams...</p>
            </div>
          ) : teams && teams.length > 0 ? (
            <div className="space-y-2">
              {teams.map((team) => (
                <button
                  key={team.id}
                  disabled={assignMutation.isPending}
                  onClick={() => assignMutation.mutate(team.id)}
                  className="w-full flex items-center justify-between p-4 rounded-2xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all group text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 group-hover:bg-blue-700 group-hover:text-white transition-colors">
                      <Users size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{team.name}</p>
                      <p className="text-xs text-gray-500">
                        {team.member_count} members • {team.patient_count}{" "}
                        patients
                      </p>
                    </div>
                  </div>
                  <CheckCircle2
                    className="text-transparent group-hover:text-blue-500 transition-colors"
                    size={20}
                  />
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">
                No teams found in your organization.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
