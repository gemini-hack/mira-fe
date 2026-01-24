"use client";

import React, { useState } from "react";
import { X, Info, UserPlus, AlertCircle } from "lucide-react";
import Button from "@/components/ui/button";
import AuthInput from "@/components/auth/auth-input";
import { teamsApi } from "@/app/lib/api/teams";
import { ApiError } from "@/app/lib/api-client";

interface AddMemberModalProps {
  teamId: string;
  teamName: string;
  onClose: () => void;
}

export default function AddMemberModal({
  teamId,
  teamName,
  onClose,
}: AddMemberModalProps) {
  const [identifier, setIdentifier] = useState(""); // Can be Email or ID depending on backend capability
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      /**
       * NOTE: Your teamsApi.addMember expects a 'userId'.
       * If your backend doesn't support adding by email, you would
       * first need to fetch the user by email to get their ID.
       */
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-4xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="p-6 flex justify-between items-center border-b border-gray-100">
          <div className="flex items-center gap-2 text-[#1A237E]">
            <UserPlus size={20} />
            <h3 className="text-xl font-bold text-gray-900">Add to Team</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* Info Banner */}
          <div className="flex gap-3 p-4 bg-blue-50 rounded-2xl border border-blue-100">
            <Info className="text-[#1A237E] shrink-0" size={20} />
            <div className="text-sm text-[#1A237E] leading-relaxed">
              <p className="font-bold">Existing Members Only</p>
              <p>
                Search for an active member of your organization to add them to{" "}
                <span className="font-bold">{teamName}</span>.
              </p>
            </div>
          </div>

          <AuthInput
            label="User Email or ID"
            placeholder="member@organization.com"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-xl text-xs font-medium animate-in slide-in-from-top-1">
              <AlertCircle size={14} />
              <p>{error}</p>
            </div>
          )}

          <div className="flex flex-col gap-3 pt-2">
            <Button
              type="submit"
              className="w-full py-4 text-lg"
              isLoading={isLoading}
              disabled={!identifier}
            >
              Confirm Addition
            </Button>
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
