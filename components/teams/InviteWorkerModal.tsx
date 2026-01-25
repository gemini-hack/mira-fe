"use client";

import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
// 1. Updated Import: Import teamsApi and DTO from your teams file
import { teamsApi, InviteWorkerDTO } from "@/app/lib/api/teams";
import {
  CheckCircle2,
  X,
  ShieldCheck,
  ChevronDown,
  Info,
  AlertCircle,
} from "lucide-react";
import Button from "@/components/ui/button";
import AuthInput from "@/components/auth/auth-input";
import { toast } from "sonner";

interface InviteWorkerModalProps {
  teamId: string;
  teamName: string;
  onClose: () => void;
}

interface ApiError {
  message?: string;
}

export default function InviteWorkerModal({
  teamId,
  teamName,
  onClose,
}: InviteWorkerModalProps) {
  const [formData, setFormData] = useState({
    email: "",
    first_name: "",
    last_name: "",
    role: "worker",
  });

  // 2. Updated Mutation: Call teamsApi.inviteWorker
  // Note: We pass the teamId and the data separately as defined in teamsApi
  const inviteMutation = useMutation({
    mutationFn: (data: InviteWorkerDTO) => teamsApi.inviteWorker(teamId, data),
    onSuccess: () => {
      toast.success(`Invitation sent to ${formData.email}`);
    },
  });

  const handleInvite = () => {
    if (!formData.email || !formData.email.includes("@")) return;

    // 3. Updated Payload: Send the object matching InviteWorkerDTO
    inviteMutation.mutate({
      email: formData.email,
      first_name: formData.first_name || undefined,
      last_name: formData.last_name || undefined,
      role: formData.role,
    });
  };

  if (inviteMutation.isSuccess) {
    return (
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white p-10 rounded-4xl text-center max-w-md w-full animate-in zoom-in duration-200 shadow-2xl">
          <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Invitation Sent
          </h2>
          <p className="text-gray-500 mb-8">
            A secure invite link has been sent to{" "}
            <span className="font-semibold text-gray-900">
              {formData.email}
            </span>
          </p>
          <Button onClick={onClose} className="w-full">
            Great, thanks
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white p-10 rounded-4xl max-w-md w-full shadow-2xl animate-in zoom-in duration-200 relative">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={20} />
        </button>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Invite to {teamName}
        </h2>
        <p className="text-sm text-gray-500 mb-6">
          Send a joining link to a new coordinator or care worker.
        </p>

        <div className="flex gap-3 p-4 bg-amber-50 rounded-2xl border border-amber-100 mb-6">
          <Info className="text-amber-600 shrink-0" size={20} />
          <div className="text-xs text-amber-700 leading-relaxed">
            <p className="font-bold">New Members Only</p>
            <p>
              This will send an email to someone <strong>not yet</strong> in
              your organization. To add existing staff, use the &quot;Add
              Member&quot; option instead.
            </p>
          </div>
        </div>

        <div className="space-y-4 mb-8">
          <div className="grid grid-cols-2 gap-4">
            <AuthInput
              label="First Name"
              placeholder="Jane"
              value={formData.first_name}
              onChange={(e) =>
                setFormData({ ...formData, first_name: e.target.value })
              }
            />
            <AuthInput
              label="Last Name"
              placeholder="Smith"
              value={formData.last_name}
              onChange={(e) =>
                setFormData({ ...formData, last_name: e.target.value })
              }
            />
          </div>

          <AuthInput
            label="Work Email"
            placeholder="worker@uuth.com"
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            required
          />

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">
              Professional Role
            </label>
            <div className="relative">
              <ShieldCheck
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                size={18}
              />
              <select
                className="w-full pl-12 pr-10 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#1A237E]/20 focus:border-[#1A237E] transition-all appearance-none cursor-pointer text-gray-700 font-medium"
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
              >
                <option value="worker">Care Worker</option>
                <option value="nurse">Nurse</option>
                <option value="doctor">Doctor</option>
                <option value="admin">Admin</option>
              </select>
              <ChevronDown
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                size={18}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <Button
            variant="primary"
            className="w-full py-4 text-lg"
            onClick={handleInvite}
            isLoading={inviteMutation.isPending}
            disabled={!formData.email || !formData.email.includes("@")}
          >
            Send Invitation
          </Button>

          <button
            onClick={onClose}
            className="py-2 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors"
          >
            Cancel
          </button>
        </div>

        {inviteMutation.isError && (
          <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-xl text-xs font-medium mt-4 animate-in slide-in-from-top-1">
            <AlertCircle size={14} />
            <p>
              {(inviteMutation.error as ApiError)?.message ||
                "Failed to send invite."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
