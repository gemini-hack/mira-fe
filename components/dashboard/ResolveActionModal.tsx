"use client";

import React, { useState } from "react";
import { XIcon, CheckCircleIcon } from "@phosphor-icons/react";

interface ResolveActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isLoading?: boolean;
}

export default function ResolveActionModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}: ResolveActionModalProps) {
  const [reason, setReason] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim()) {
      onConfirm(reason.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-lg border border-gray-200 w-full max-w-md animate-in zoom-in-95 duration-200 overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-neutral-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircleIcon size={20} weight="duotone" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-neutral-900">
                Resolve Action
              </h3>
              <p className="text-xs text-neutral-500 font-medium">
                Provide a reason for manual resolution
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-full transition-colors"
          >
            <XIcon size={20} weight="bold" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">
                Clinical Reason
              </label>
              <span
                className={`text-[10px] font-medium ${reason.length < 5 ? "text-amber-500" : "text-emerald-500"}`}
              >
                {reason.length}/5 minimum
              </span>
            </div>
            <textarea
              required
              autoFocus
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Clinician verified patient state and marked as resolved..."
              className="w-full h-32 p-4 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 focus:bg-white rounded-xl outline-none text-sm font-medium transition-all resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 text-sm font-medium text-neutral-500 hover:bg-neutral-50 rounded-xl transition-colors border border-neutral-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={reason.trim().length < 5 || isLoading}
              className="flex-1 px-4 py-3 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors border border-indigo-600"
            >
              {isLoading ? "Resolving..." : "Confirm Resolution"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
