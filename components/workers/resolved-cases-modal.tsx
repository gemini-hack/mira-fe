"use client";

import React, { useEffect, useState } from "react";
import { X, CheckCircle, Calendar, User, Loader2 } from "lucide-react";
import { appointmentsApi, Appointment } from "@/app/lib/api/appointments";
import { format } from "date-fns";

interface ResolvedCasesModalProps {
  onClose: () => void;
}

export default function ResolvedCasesModal({
  onClose,
}: ResolvedCasesModalProps) {
  const [items, setItems] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadResolved() {
      try {
        const data = await appointmentsApi.listResolved({ skip: 0, limit: 10 });
        setItems(data.items);
      } catch (error) {
        console.error("Failed to load resolved cases", error);
      } finally {
        setLoading(false);
      }
    }
    loadResolved();
  }, []);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-[2.5rem] max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col border border-gray-200">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">
              Resolved Cases
            </h2>
            <p className="text-sm text-gray-500 font-medium mt-1">
              Recently completed patient interactions
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white rounded-full text-gray-400"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2
                className="animate-spin text-indigo-600 mb-4"
                size={32}
              />
              <p className="text-gray-500 font-medium">Fetching records...</p>
            </div>
          ) : items.length > 0 ? (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="p-5 border border-gray-100 rounded-3xl flex items-center gap-4 hover:border-green-200 hover:bg-green-50/30 transition-all"
                >
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 shrink-0">
                    <CheckCircle size={24} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h4 className="font-medium text-gray-900">
                        {item.patient_name}
                      </h4>
                      <span className="text-[10px] uppercase font-medium px-2 py-1 bg-green-100 text-green-700 rounded-md tracking-wider">
                        {item.visit_mode?.replace("_", " ")}
                      </span>
                    </div>
                    <div className="flex gap-4 mt-2">
                      <div className="flex items-center text-xs text-gray-500 gap-1.5">
                        <Calendar size={14} className="text-gray-400" />
                        {format(
                          new Date(
                            item.scheduled_time || item.appointment_date
                          ),
                          "MMM d, yyyy • h:mm a"
                        )}
                      </div>
                      <div className="flex items-center text-xs text-gray-500 gap-1.5">
                        <User size={14} className="text-gray-400" />
                        {item.worker_name}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-gray-400">
              No resolved cases found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
