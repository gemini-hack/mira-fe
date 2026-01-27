"use client";

import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, X, Loader2 } from "lucide-react";

export type ToastType = "success" | "error" | "loading";

interface CustomToastProps {
  message: string;
  type: ToastType;
  isVisible: boolean;
  onClose: () => void;
}

export default function CustomToast({
  message,
  type,
  isVisible,
  onClose,
}: CustomToastProps) {
  useEffect(() => {
    if (isVisible && type !== "loading") {
      const timer = setTimeout(onClose, 4000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, type, onClose]);

  if (!isVisible) return null;

  const styles = {
    success: "bg-green-50 border-green-200 text-green-800",
    error: "bg-red-50 border-red-200 text-red-800",
    loading: "bg-indigo-50 border-indigo-200 text-indigo-800",
  };

  const icons = {
    success: <CheckCircle2 size={18} className="text-green-600" />,
    error: <AlertCircle size={18} className="text-red-600" />,
    loading: <Loader2 size={18} className="text-indigo-600 animate-spin" />,
  };

  return (
    <div className="fixed bottom-6 right-6 z-100 animate-in slide-in-from-right-full fade-in duration-300">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-lg min-w-75 ${styles[type]}`}
      >
        {icons[type]}
        <p className="text-sm font-semibold flex-1">{message}</p>
        {type !== "loading" && (
          <button
            onClick={onClose}
            className="p-1 hover:bg-black/5 rounded-full transition-colors"
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
