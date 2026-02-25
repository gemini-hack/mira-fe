import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { teamsApi } from "@/app/lib/api/teams";
import Button from "@/components/ui/button";
import {
  UsersIcon,
  TextAlignLeftIcon,
  XIcon,
  PlusCircleIcon,
} from "@phosphor-icons/react";

export default function CreateTeamModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const queryClient = useQueryClient();

  const mutation = useMutation({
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
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-md animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="flex min-h-full items-center justify-center p-4 pointer-events-none">
        <div className="bg-white w-full max-w-md rounded-lg p-10 animate-in zoom-in duration-300 relative border border-gray-200 pointer-events-auto">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-8 right-8 text-gray-400 hover:text-black hover:rotate-90 transition-all duration-300 z-10"
          >
            <XIcon size={24} weight="bold" />
          </button>

          <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-[#1A237E] mb-6">
            <PlusCircleIcon size={32} weight="duotone" />
          </div>

          <h2 className="text-[28px] font-semibold text-black tracking-tight mb-2">
            Create New Team
          </h2>
          <p className="text-gray-400 text-sm font-medium mb-8">
            Establish a new specialized clinical unit for your healthcare
            organization.
          </p>

          <div className="space-y-6">
            {/* Team Name Input */}
            <div className="space-y-2">
              <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest ml-1">
                Team Definition
              </label>
              <div className="relative group">
                <UsersIcon
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#1A237E] transition-colors"
                  size={20}
                  weight="duotone"
                />
                <input
                  className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-transparent focus:border-[#1A237E]/10 focus:bg-white rounded-2xl outline-none text-sm font-medium placeholder:text-gray-400 placeholder:font-medium transition-all"
                  placeholder="e.g. Critical Care Unit"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            {/* Description Input */}
            <div className="space-y-2">
              <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest ml-1">
                Internal Scope (Optional)
              </label>
              <div className="relative group">
                <TextAlignLeftIcon
                  className="absolute left-4 top-4 text-gray-400 group-focus-within:text-[#1A237E] transition-colors"
                  size={20}
                  weight="duotone"
                />
                <textarea
                  className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-transparent focus:border-[#1A237E]/10 focus:bg-white rounded-2xl outline-none text-sm font-medium placeholder:text-gray-400 transition-all min-h-[120px] resize-none"
                  placeholder="Briefly define this clinical unit's responsibilities..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3">
            <Button
              className="w-full h-14 rounded-lg bg-[#1A237E] hover:bg-[#1A237E]/90 text-white border border-[#1A237E] font-medium text-md"
              onClick={handleSubmit}
              isLoading={mutation.isPending}
              disabled={!name.trim()}
            >
              Create Clinical Team
            </Button>
            <button
              onClick={onClose}
              className="w-full py-3 text-sm font-medium text-gray-400 hover:text-gray-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
