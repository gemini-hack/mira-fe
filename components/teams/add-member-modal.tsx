import React, { useState } from "react";
import {
  XIcon,
  UserPlusIcon,
  WarningCircleIcon,
  IdentificationCardIcon,
} from "@phosphor-icons/react";
import Button from "@/components/ui/button";
import { teamsApi } from "@/app/lib/api/teams";
import { ApiError } from "@/app/lib/api-client";

interface AddMemberModalProps {
  teamId: string;
  _teamName?: string;
  onClose: () => void;
}

export default function AddMemberModal({
  teamId,
  _teamName,
  onClose,
}: AddMemberModalProps) {
  const [identifier, setIdentifier] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await teamsApi.addMember(teamId, identifier);
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(
          err.message || "Could not find a member with that information."
        );
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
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
        <div className="bg-white w-full max-w-md rounded-lg animate-in zoom-in duration-300 relative border border-gray-200 pointer-events-auto">
          <div className="p-8 flex justify-between items-center border-b border-gray-50">
            <div className="flex items-center gap-3 text-[#1A237E]">
              <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                <UserPlusIcon size={24} weight="duotone" />
              </div>
              <h3 className="text-xl font-semibold text-black tracking-tight">
                Add to Team
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-black hover:rotate-90 transition-all duration-300"
            >
              <XIcon size={24} weight="bold" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {/* Info Banner */}
            {/* <div className="flex gap-4 p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50">
              <InfoIcon className="text-blue-600 shrink-0" size={20} weight="duotone" />
              <div className="text-[11px] text-blue-800 leading-relaxed font-medium">
                <p className="font-black uppercase tracking-widest mb-1">Internal Directory</p>
                <p>
                  Search for an active member of your organization to add them to{" "}
                  <span className="font-semibold text-blue-900">{teamName}</span>.
                </p>
              </div>
            </div> */}

            <div className="space-y-2">
              <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest ml-1">
                Clinician Identifier
              </label>
              <div className="relative group">
                <IdentificationCardIcon
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#1A237E] transition-colors"
                  size={20}
                  weight="duotone"
                />
                <input
                  className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-transparent focus:border-[#1A237E]/10 focus:bg-white rounded-2xl outline-none text-sm font-medium placeholder:font-medium transition-all"
                  placeholder="clinician@organization.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-4 bg-red-50 text-red-600 rounded-2xl text-[11px] font-medium animate-in slide-in-from-top-1">
                <WarningCircleIcon size={16} weight="fill" />
                <p className="uppercase tracking-wider">{error}</p>
              </div>
            )}

            <div className="flex flex-col gap-3 pt-2">
              <Button
                type="submit"
                className="w-full h-14 rounded-lg bg-[#1A237E] hover:bg-[#1A237E]/90 text-white border border-[#1A237E] font-medium"
                isLoading={isLoading}
                disabled={!identifier}
              >
                Confirm Addition
              </Button>
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="py-2 text-sm font-medium text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
