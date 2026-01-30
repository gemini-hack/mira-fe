"use client";

import React from "react";
import Image from "next/image";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Calendar,
  Trash2,
  CheckCircle2,
  Mail,
  AlertCircle,
  Settings2,
  Clock,
  ListChecks,
} from "lucide-react";
import { calendarApi } from "@/app/lib/api/calender-integration";
import { toast } from "sonner";

export default function ManageCalendarPage() {
  const queryClient = useQueryClient();

  /* ---------------- 1. DATA FETCHING ---------------- */

  const { data: status, isLoading: loadingStatus } = useQuery({
    queryKey: ["google-status"],
    queryFn: () => calendarApi.getStatus(),
  });

  const { data: calendarsData, isLoading: loadingCalendars } = useQuery({
    queryKey: ["google-calendars"],
    queryFn: () => calendarApi.listCalendars(),
    enabled: !!status?.connected, // Only fetch if connected
  });

  /* ---------------- 2. MUTATIONS ---------------- */

  const initiateMutation = useMutation({
    mutationFn: () => calendarApi.initiateOAuth(),
    onSuccess: (data) => {
      toast.success(data.message || "Magic link sent to your email!");
    },
    onError: () => toast.error("Failed to initiate connection"),
  });

  const disconnectMutation = useMutation({
    mutationFn: () => calendarApi.disconnect(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["google-status"] });
      toast.success("Google Calendar disconnected");
    },
    onError: () => toast.error("Failed to disconnect"),
  });

  /* ---------------- 3. RENDER ---------------- */

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#1A237E] tracking-tight">
            Google Integration
          </h1>
          <p className="text-gray-500 font-medium">
            Manage your Google Calendar connection and sync settings.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Connection Status Card */}
          <div className="bg-white rounded-4xl p-8 border border-gray-100 shadow-sm">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
              <CheckCircle2
                className={
                  status?.connected ? "text-green-500" : "text-gray-300"
                }
                size={20}
              />
              Integration Status
            </h2>

            {loadingStatus ? (
              <div className="h-24 bg-gray-50 animate-pulse rounded-2xl" />
            ) : !status?.connected ? (
              <div className="text-center py-10 border-2 border-dashed border-gray-100 rounded-3xl">
                <Calendar className="mx-auto text-gray-200 mb-4" size={48} />
                <p className="text-gray-500 font-bold mb-4">
                  No Google account connected
                </p>
                <button
                  onClick={() => initiateMutation.mutate()}
                  disabled={initiateMutation.isPending}
                  className="flex items-center gap-2 mx-auto bg-[#1A237E] text-white px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-all disabled:opacity-50"
                >
                  <Mail size={18} />
                  {initiateMutation.isPending
                    ? "SENDING LINK..."
                    : "CONNECT VIA EMAIL"}
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between p-6 bg-green-50/50 rounded-2xl border border-green-100">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center shadow-sm relative">
                    <Image
                      src="https://www.gstatic.com/images/branding/product/1x/calendar_2020q4_48dp.png"
                      alt="Google Calendar"
                      width={32}
                      height={32}
                    />
                  </div>
                  <div>
                    <p className="font-black text-[#1A237E] text-lg">
                      {status.email}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase text-green-600 bg-white px-2 py-0.5 rounded border border-green-200">
                        {status.status}
                      </span>
                      <span className="text-[10px] text-gray-400 font-bold">
                        Synced{" "}
                        {new Date(status.last_synced_at).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => disconnectMutation.mutate()}
                  disabled={disconnectMutation.isPending}
                  className="p-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                >
                  <Trash2 size={22} />
                </button>
              </div>
            )}
          </div>

          {/* List of Calendars (New Section based on listCalendars endpoint) */}
          {status?.connected && (
            <div className="bg-white rounded-4xl p-8 border border-gray-100 shadow-sm">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                <ListChecks className="text-blue-500" size={20} />
                Available Calendars
              </h2>

              {loadingCalendars ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-12 bg-gray-50 animate-pulse rounded-xl"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {calendarsData?.calendars.map((cal) => (
                    <div
                      key={cal.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-transparent hover:border-blue-100 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-3 w-3 rounded-full ${cal.primary ? "bg-blue-500" : "bg-gray-300"}`}
                        />
                        <div>
                          <p className="text-sm font-bold text-[#1A237E]">
                            {cal.summary}
                          </p>
                          {cal.primary && (
                            <span className="text-[9px] font-black text-blue-600 uppercase">
                              Primary
                            </span>
                          )}
                        </div>
                      </div>
                      <div
                        className={`text-[10px] font-bold px-2 py-1 rounded ${cal.selected ? "bg-blue-100 text-blue-700" : "bg-gray-200 text-gray-500"}`}
                      >
                        {cal.selected ? "SELECTED" : "IDLE"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Information & Settings */}
        <div className="space-y-6">
          <div className="bg-[#1A237E] text-white rounded-4xl p-8 shadow-xl relative overflow-hidden">
            <Settings2
              className="absolute -right-4 -bottom-4 text-white/5"
              size={120}
            />
            <h3 className="text-lg font-bold mb-6">Integration Details</h3>
            <div className="space-y-6 relative z-10">
              <div className="flex items-center gap-3">
                <Clock className="text-amber-400" size={20} />
                <div>
                  <p className="text-xs font-black uppercase tracking-tighter text-blue-200">
                    Sync Frequency
                  </p>
                  <p className="text-sm font-bold italic text-white">
                    Real-time (Webhooks)
                  </p>
                </div>
              </div>
              <div className="pt-4 border-t border-white/10">
                <p className="text-[11px] text-blue-200 leading-relaxed font-medium">
                  Appointments created in Mira are automatically pushed to your
                  Google Calendar.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 rounded-4xl p-6 border border-amber-100">
            <div className="flex items-start gap-3">
              <AlertCircle className="text-amber-600 shrink-0" size={20} />
              <div>
                <p className="text-xs font-black text-amber-900 uppercase mb-1">
                  How it works
                </p>
                <p className="text-[11px] text-amber-700 leading-relaxed">
                  Connecting your account requires high-level permissions to
                  read/write events. We only sync clinical-related schedules.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
