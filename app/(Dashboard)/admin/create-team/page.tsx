"use client";

import React, { useState } from "react";
import { Plus, Users, Mail } from "lucide-react";
import Button from "@/components/ui/button";

interface Team {
  id: string;
  name: string;
  workerCount: number;
}

export default function CreateTeamPage() {
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<string>("");
  const [teams, setTeams] = useState<Team[]>([
    { id: "1", name: "Maternal Health Team", workerCount: 5 },
    { id: "2", name: "HIV Following Team", workerCount: 3 },
    { id: "3", name: "Childhood TB/Malaria Team", workerCount: 4 },
  ]);

  const handleInviteClick = (teamName: string) => {
    setSelectedTeam(teamName);
    setShowInviteModal(true);
  };

  const handleAddTeam = () => {
    const teamName = prompt("Enter new team name:");
    if (teamName) {
      const newTeam: Team = {
        id: Math.random().toString(36).substr(2, 9),
        name: teamName,
        workerCount: 0,
      };
      // setTeams is now being read/used here
      setTeams([...teams, newTeam]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10">
      {/* Welcome Header Card */}
      <div className="bg-[#1A237E] rounded-2xl p-10 text-center text-white mb-10">
        <h1 className="text-3xl font-bold mb-2">Welcome, UUTH!</h1>
        <p className="text-blue-100 opacity-80">
          Let&apos;s create teams and invite your care coordination staff
        </p>
      </div>

      {/* Teams Management Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="grid grid-cols-2 gap-8 mb-6 pb-2 border-b border-gray-50 text-sm font-semibold text-gray-400 px-4">
          <span>Teams</span>
          <span className="text-right">Workers</span>
        </div>

        <div className="space-y-4">
          {teams.map((team) => (
            <div
              key={team.id}
              className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-xl transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-blue-50 rounded-lg text-[#1A237E]">
                  <Users size={20} />
                </div>
                <span className="font-medium text-gray-800">{team.name}</span>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-gray-500 text-sm">
                  {team.workerCount} workers
                </span>
                <Button
                  variant="outline"
                  className="w-auto px-4 py-2 text-xs"
                  onClick={() => handleInviteClick(team.name)}
                >
                  Invite workers
                </Button>
              </div>
            </div>
          ))}

          <button
            className="w-full flex items-center gap-3 p-4 text-[#1A237E] font-semibold hover:bg-blue-50 rounded-xl transition-colors mt-4 border-2 border-dashed border-gray-100"
            onClick={handleAddTeam}
          >
            <Plus size={20} />
            Add Team
          </button>
        </div>
      </div>

      {/* Invite Modal Overlay */}
      {showInviteModal && (
        <InviteWorkerModal
          teamName={selectedTeam}
          onClose={() => setShowInviteModal(false)}
        />
      )}
    </div>
  );
}

/* -------------------- Sub-Component: Invite Modal -------------------- */

function InviteWorkerModal({
  teamName,
  onClose,
}: {
  teamName: string;
  onClose: () => void;
}) {
  const [email, setEmail] = useState("");

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl p-10 text-center shadow-2xl animate-in fade-in zoom-in duration-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Invite <span className="text-blue-600">workers</span> to a team.
        </h2>

        <div className="inline-block px-3 py-1 bg-gray-100 rounded-full text-xs font-bold text-gray-500 mb-8">
          {teamName}
        </div>

        <div className="text-left mb-8">
          <label className="text-xs font-bold text-gray-400 uppercase ml-1">
            Work Email
          </label>
          <div className="relative mt-2">
            <Mail
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="email"
              placeholder="worker@uuth.com"
              className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-900"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <Button
          className="bg-[#1A237E] hover:bg-blue-800 text-white py-4 rounded-2xl w-full"
          onClick={() => {
            console.warn(`Invited ${email} to ${teamName}`);
            onClose();
          }}
        >
          Send invitation
        </Button>

        <button
          onClick={onClose}
          className="mt-6 text-sm text-gray-400 hover:text-gray-600 font-medium"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
