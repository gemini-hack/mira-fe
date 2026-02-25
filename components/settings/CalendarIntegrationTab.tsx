"use client";

import React from "react";
import { Icon } from "@iconify/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CalendarIcon,
  TrashIcon,
  CheckCircleIcon,
  EnvelopeIcon,
  WarningCircleIcon,
  GearIcon,
  ClockIcon,
  ListChecksIcon,
} from "@phosphor-icons/react";
import { calendarApi } from "@/app/lib/api/calendar-integration";
import { toast } from "sonner";

export default function CalendarIntegrationTab() {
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
    <div className="space-y-8 animate-in fade-in zoom-in-95">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Connection Status Card */}
          <div className="bg-white rounded-4xl p-8 border border-gray-200">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2 text-black">
              <CheckCircleIcon
                weight="duotone"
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
              <div className="text-center py-10 border-2 border-dashed border-gray-100 rounded-3xl bg-gray-50/50">
                <CalendarIcon
                  weight="duotone"
                  className="mx-auto text-gray-200 mb-4"
                  size={48}
                />
                <p className="text-gray-500 font-semibold mb-4 text-sm">
                  No Google account connected
                </p>
                <button
                  onClick={() => initiateMutation.mutate()}
                  disabled={initiateMutation.isPending}
                  className="flex items-center gap-2 mx-auto bg-[#1A237E] text-white px-6 py-3 rounded-xl font-semibold text-sm hover:opacity-90 transition-all disabled:opacity-50 border border-indigo-950"
                >
                  <EnvelopeIcon weight="duotone" size={18} />
                  {initiateMutation.isPending
                    ? "Sending link..."
                    : "Connect via email"}
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between p-6 bg-gray-50 rounded-3xl border border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center border border-gray-200">
                    <Icon
                      icon="simple-icons:googlecalendar"
                      width={32}
                      className="text-[#4285F4]"
                    />
                  </div>
                  <div>
                    <p className="font-semibold text-black text-lg leading-tight">
                      {status.email}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-black uppercase text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-100">
                        {status.status}
                      </span>
                      <span className="text-[10px] text-gray-400 font-semibold">
                        Synced{" "}
                        {new Date(status.last_synced_at).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => disconnectMutation.mutate()}
                  disabled={disconnectMutation.isPending}
                  className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  title="Disconnect"
                >
                  <TrashIcon weight="duotone" size={22} />
                </button>
              </div>
            )}
          </div>

          {/* List of Calendars */}
          {status?.connected && (
            <div className="bg-white rounded-4xl p-8 border border-gray-200">
              <h2 className="text-lg font-semibold mb-6 flex items-center gap-2 text-black">
                <ListChecksIcon
                  weight="duotone"
                  className="text-blue-500"
                  size={20}
                />
                Available Calendars
              </h2>

              {loadingCalendars ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-12 bg-gray-50 animate-pulse rounded-2xl"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {calendarsData?.calendars.map((cal) => (
                    <div
                      key={cal.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-transparent hover:border-blue-100 transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-2.5 w-2.5 rounded-full ${cal.primary ? "bg-blue-500" : "bg-gray-300"}`}
                        />
                        <div>
                          <p className="text-sm font-semibold text-black group-hover:text-blue-700 transition-colors">
                            {cal.summary}
                          </p>
                          {cal.primary && (
                            <span className="text-[9px] font-black text-blue-600 uppercase tracking-wider">
                              Primary
                            </span>
                          )}
                        </div>
                      </div>
                      <div
                        className={`text-[9px] font-black px-2 py-1 rounded-lg transition-colors ${cal.selected ? "bg-blue-100 text-blue-700 font-semibold" : "bg-gray-200 text-gray-500"}`}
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
          <div className="bg-white rounded-4xl p-8 border border-gray-200 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-[#1A237E]" />
            <h3 className="text-lg font-semibold mb-6 text-black flex items-center gap-2">
              <GearIcon
                weight="duotone"
                className="text-blue-500 group-hover:rotate-45 transition-transform duration-500"
                size={22}
              />
              Integration Details
            </h3>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-blue-50 rounded-xl text-blue-600 border border-blue-100">
                  <ClockIcon weight="duotone" size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">
                    Sync Frequency
                  </p>
                  <p className="text-sm font-semibold text-black">
                    Real-time{" "}
                    <span className="text-[10px] font-medium text-gray-400 ml-1">
                      (Webhooks)
                    </span>
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-100 text-[11px] text-gray-500 leading-relaxed font-medium">
                <p>
                  Appointments created in Mira are automatically pushed to your
                  Google Calendar in real-time.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-amber-50/50 rounded-4xl p-6 border border-amber-100 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-amber-400 opacity-30" />
            <div className="flex items-start gap-3">
              <WarningCircleIcon
                weight="duotone"
                className="text-amber-600 shrink-0"
                size={22}
              />
              <div className="space-y-2">
                <p className="text-xs font-black text-amber-900 uppercase tracking-wider">
                  Data Privacy Note
                </p>
                <p className="text-[11px] text-amber-700 leading-relaxed font-medium">
                  Connecting requires permissions to read/write events. We
                  strictly only sync
                  <span className="font-semibold">
                    {" "}
                    clinical-related schedules
                  </span>
                  . Personal events remain private.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
