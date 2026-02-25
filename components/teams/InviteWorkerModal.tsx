import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { teamsApi, InviteWorkerDTO } from "@/app/lib/api/teams";
import {
  CheckCircleIcon,
  XIcon,
  ShieldCheckIcon,
  WarningCircleIcon,
  PaperPlaneTiltIcon,
  EnvelopeSimpleIcon,
  UserIcon,
} from "@phosphor-icons/react";
import Button from "@/components/ui/button";
import { toast } from "sonner";
import { Select } from "@/components/ui/select";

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

  const inviteMutation = useMutation({
    mutationFn: (data: InviteWorkerDTO) => teamsApi.inviteWorker(teamId, data),
    onSuccess: () => {
      toast.success(`Invitation sent to ${formData.email}`);
    },
  });

  const handleInvite = () => {
    if (!formData.email || !formData.email.includes("@")) return;

    inviteMutation.mutate({
      email: formData.email,
      first_name: formData.first_name || undefined,
      last_name: formData.last_name || undefined,
      role: formData.role,
    });
  };

  if (inviteMutation.isSuccess) {
    return (
      <div className="fixed inset-0 z-[100] overflow-y-auto">
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-md animate-in fade-in duration-300"
          onClick={onClose}
        />
        <div className="flex min-h-full items-center justify-center p-4 pointer-events-none">
          <div className="bg-white p-10 rounded-[32px] text-center max-w-md w-full animate-in zoom-in duration-300 border border-gray-200 pointer-events-auto">
            <div className="w-16 h-16 bg-green-50 text-green-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <CheckCircleIcon size={32} weight="duotone" />
            </div>
            <h2 className="text-[28px] font-semibold text-black tracking-tight mb-2">
              Invitation Sent
            </h2>
            <p className="text-gray-400 font-medium mb-8">
              A secure joining link has been dispatched to{" "}
              <span className="font-medium text-black">{formData.email}</span>
            </p>
            <Button
              onClick={onClose}
              className="w-full h-14 rounded-2xl bg-[#1A237E] hover:bg-[#1A237E]/90 border border-[#1A237E]"
            >
              Awaiting Confirmation
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-md animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="flex min-h-full items-center justify-center p-4 pointer-events-none">
        <div className="bg-white p-10 rounded-lg max-w-md w-full animate-in zoom-in duration-300 relative border border-gray-200 pointer-events-auto">
          <button
            onClick={onClose}
            className="absolute top-8 right-8 text-gray-400 hover:text-black hover:rotate-90 transition-all duration-300 z-10"
          >
            <XIcon size={24} weight="bold" />
          </button>

          <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600 mb-6">
            <PaperPlaneTiltIcon size={32} weight="duotone" />
          </div>

          <h2 className="text-[28px] font-semibold text-black tracking-tight mb-2">
            Invite Staff
          </h2>
          <p className="text-gray-400 text-sm font-medium mb-6">
            Provision a clinical seat for{" "}
            <span className="text-[#1A237E] font-medium">{teamName}</span>.
          </p>

          {/* <div className="flex gap-4 p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50 mb-8">
            <InfoIcon className="text-blue-600 shrink-0" size={20} weight="duotone" />
            <div className="text-[11px] text-blue-800 leading-relaxed font-medium">
              <p className="font-black uppercase tracking-widest mb-1">External Provisioning</p>
              <p>
                This invitation is for users <strong>not yet</strong> registered in the organization.
              </p>
            </div>
          </div> */}

          <div className="space-y-5 mb-10">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest ml-1">
                  First Name
                </label>
                <div className="relative group">
                  <UserIcon
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#1A237E]"
                    size={18}
                    weight="duotone"
                  />
                  <input
                    className="w-full pl-10 pr-4 py-3 bg-gray-50/50 border border-transparent focus:border-[#1A237E]/10 focus:bg-white rounded-xl outline-none text-sm font-medium placeholder:font-medium transition-all"
                    placeholder="Jane"
                    value={formData.first_name}
                    onChange={(e) =>
                      setFormData({ ...formData, first_name: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest ml-1">
                  Last Name
                </label>
                <div className="relative group">
                  <UserIcon
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#1A237E]"
                    size={18}
                    weight="duotone"
                  />
                  <input
                    className="w-full pl-10 pr-4 py-3 bg-gray-50/50 border border-transparent focus:border-[#1A237E]/10 focus:bg-white rounded-xl outline-none text-sm font-medium placeholder:font-medium transition-all"
                    placeholder="Smith"
                    value={formData.last_name}
                    onChange={(e) =>
                      setFormData({ ...formData, last_name: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest ml-1">
                Work Email
              </label>
              <div className="relative group">
                <EnvelopeSimpleIcon
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#1A237E]"
                  size={18}
                  weight="duotone"
                />
                <input
                  className="w-full pl-10 pr-4 py-3 bg-gray-50/50 border border-transparent focus:border-[#1A237E]/10 focus:bg-white rounded-xl outline-none text-sm font-medium placeholder:font-medium transition-all"
                  placeholder="clinician@health.com"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest ml-1">
                Organization Role
              </label>
              <div className="relative group/role">
                <Select
                  options={[
                    { label: "Clinical Worker", value: "worker" },
                    { label: "Registered Nurse", value: "nurse" },
                    { label: "Medical Doctor", value: "doctor" },
                    { label: "Administrator", value: "admin" },
                  ]}
                  value={formData.role}
                  onChange={(val) => setFormData({ ...formData, role: val })}
                  icon={
                    <ShieldCheckIcon
                      className="text-gray-400 group-focus-within/role:text-[#1A237E]"
                      size={18}
                      weight="duotone"
                    />
                  }
                  className="w-full px-4 py-3 bg-gray-50/50 border border-transparent focus:border-[#1A237E]/10 focus:bg-white rounded-xl outline-none text-sm font-medium transition-all"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Button
              className="w-full h-14 rounded-lg bg-[#1A237E] hover:bg-[#1A237E]/90 text-white border border-[#1A237E] font-medium"
              onClick={handleInvite}
              isLoading={inviteMutation.isPending}
              disabled={!formData.email || !formData.email.includes("@")}
            >
              Dispatch Invitation
            </Button>

            <button
              onClick={onClose}
              className="py-2 text-sm font-medium text-gray-400 hover:text-gray-600 transition-colors"
            >
              Cancel
            </button>
          </div>

          {inviteMutation.isError && (
            <div className="flex items-center gap-2 p-4 bg-red-50 text-red-600 rounded-2xl text-[11px] font-medium mt-4 animate-in slide-in-from-top-1">
              <WarningCircleIcon size={16} weight="fill" />
              <p className="uppercase tracking-wider">
                {(inviteMutation.error as ApiError)?.message ||
                  "Access Provisioning Failed"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
