import React from "react";
import { XIcon, GitBranchIcon } from "@phosphor-icons/react";

interface DecisionTraceModalProps {
  isOpen: boolean;
  onClose: () => void;
  trace: Record<string, unknown> | null;
  agentName?: string;
}

export default function DecisionTraceModal({
  isOpen,
  onClose,
  trace,
  agentName = "Agent",
}: DecisionTraceModalProps) {
  if (!isOpen || !trace) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-lg border border-gray-200 w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-neutral-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <GitBranchIcon size={20} weight="duotone" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-neutral-900">
                Decision Trace
              </h3>
              <p className="text-xs text-neutral-500 font-medium">
                Analysis logic for {agentName}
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

        <div className="flex-1 overflow-auto p-0 bg-[#0d1117]">
          <pre className="text-xs md:text-sm font-mono leading-relaxed p-6 text-neutral-300">
            {JSON.stringify(trace, null, 2)}
          </pre>
        </div>

        <div className="p-4 border-t border-gray-200 bg-white flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 rounded-xl transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
