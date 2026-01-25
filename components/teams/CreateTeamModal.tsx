"use client";

import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { teamsApi } from "@/app/lib/api/teams";
import Button from "@/components/ui/button";
import { Layout, TextQuote, X } from "lucide-react";

export default function CreateTeamModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const queryClient = useQueryClient();

  const mutation = useMutation({
    // mutationFn now correctly receives the CreateTeamDTO object
    mutationFn: (newTeam: { name: string; description?: string }) =>
      teamsApi.createTeam(newTeam),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teams"] });
      onClose();
    },
  });

  const handleSubmit = () => {
    if (!name.trim()) return;
    mutation.mutate({
      name: name.trim(),
      description: description.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-4xl p-10 shadow-2xl animate-in zoom-in duration-200 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={20} />
        </button>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">Create Team</h2>
        <p className="text-sm text-gray-500 mb-8">
          Set up a new specialized group for your staff.
        </p>

        <div className="space-y-6">
          {/* Team Name Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase ml-1">
              Team Name
            </label>
            <div className="relative">
              <Layout
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#1A237E]/20 focus:border-[#1A237E] transition-all"
                placeholder="e.g. Maternal Health"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          {/* Description Input (Optional) */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase ml-1">
              Description (Optional)
            </label>
            <div className="relative">
              <TextQuote
                className="absolute left-4 top-4 text-gray-400"
                size={18}
              />
              <textarea
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#1A237E]/20 focus:border-[#1A237E] transition-all min-h-25 resize-none"
                placeholder="Briefly describe the team's purpose..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="mt-10">
          <Button
            variant="primary"
            className="w-full"
            onClick={handleSubmit}
            isLoading={mutation.isPending}
            disabled={!name.trim()}
          >
            Create Team
          </Button>
        </div>
      </div>
    </div>
  );
}
