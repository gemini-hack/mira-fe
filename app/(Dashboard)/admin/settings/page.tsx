"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  settingsApi,
  AvailableNumber,
  AgentSettings,
} from "@/app/lib/api/settings";
import {
  PhoneIcon,
  RobotIcon as BotIcon,
  CircleNotchIcon as Loader2Icon,
  XIcon,
  HashIcon,
  ShieldWarningIcon as ShieldAlertIcon,
  PlusIcon,
  FloppyDiskIcon as SaveIcon,
  ArrowCounterClockwiseIcon as RotateCcwIcon,
  MagnifyingGlassIcon as SearchIcon,
  CalendarIcon,
} from "@phosphor-icons/react";
import Button from "@/components/ui/button";
import CustomToast, { ToastType } from "@/components/ui/custom-toast";
import CalendarIntegrationTab from "@/components/settings/CalendarIntegrationTab";
import { Select } from "@/components/ui/select";

type TabType = "agent" | "phone" | "calendar";

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabType>("agent");

  // Local state for tracking manual edits
  const [agentForm, setAgentForm] = useState<Partial<AgentSettings>>({});

  // Telephony Search State
  const [areaCode, setAreaCode] = useState("");
  const [isProvisionModalOpen, setIsProvisionModalOpen] = useState(false);
  const [targetNumber, setTargetNumber] = useState("");

  const [notification, setNotification] = useState<{
    show: boolean;
    msg: string;
    type: ToastType;
  }>({ show: false, msg: "", type: "success" });

  const showNotify = (msg: string, type: ToastType = "success") => {
    setNotification({ show: true, msg, type });
  };

  /* -------------------- Queries -------------------- */

  const { data: agentData, isLoading: loadingAgent } = useQuery({
    queryKey: ["settings", "agent"],
    queryFn: () => settingsApi.getAgentSettings(),
  });

  /**
   * FIX: Avoid calling setState inside useEffect.
   * We adjust the state during the render phase if the agentForm is empty
   * and we have fresh data from the server.
   */
  if (agentData && Object.keys(agentForm).length === 0) {
    setAgentForm({
      agent_name: agentData.agent_name,
      voice_style: agentData.voice_style,
      greeting: agentData.greeting,
    });
  }

  const { data: phoneStatus, isLoading: loadingPhone } = useQuery({
    queryKey: ["settings", "phone"],
    queryFn: () => settingsApi.getPhoneStatus(),
  });

  const { data: availableNumbers, isFetching: isSearching } = useQuery({
    queryKey: ["available-numbers", areaCode],
    queryFn: () =>
      settingsApi.searchAvailableNumbers({
        country: "US",
        area_code: areaCode,
      }),
    enabled: areaCode.length === 3,
  });

  /* -------------------- Mutations -------------------- */

  const updateAgentMutation = useMutation({
    mutationFn: (data: Partial<AgentSettings>) =>
      settingsApi.updateAgentSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", "agent"] });
      showNotify("AI Agent settings updated successfully");
    },
    onError: () => showNotify("Failed to update settings", "error"),
  });

  const resetAgentMutation = useMutation({
    mutationFn: () => settingsApi.resetAgentSettings(),
    onSuccess: () => {
      // Clear local state so the render-phase logic re-initializes from defaults
      setAgentForm({});
      queryClient.invalidateQueries({ queryKey: ["settings", "agent"] });
      showNotify("Settings restored to defaults", "success");
    },
    onError: () => showNotify("Failed to reset settings", "error"),
  });

  const provisionMutation = useMutation({
    mutationFn: (phone_number: string) =>
      settingsApi.provisionPhone({ phone_number }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", "phone"] });
      showNotify("Number provisioned successfully!", "success");
      setIsProvisionModalOpen(false);
      setTargetNumber("");
    },
    onError: () =>
      showNotify("Provisioning failed. Check format or balance.", "error"),
  });

  const disablePhoneMutation = useMutation({
    mutationFn: () => settingsApi.disablePhone(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", "phone"] });
      showNotify("Number released successfully", "success");
    },
    onError: () => showNotify("Failed to disable line", "error"),
  });

  /* -------------------- Helpers -------------------- */

  const hasChanges =
    agentData &&
    (agentForm.agent_name !== agentData.agent_name ||
      agentForm.voice_style !== agentData.voice_style ||
      agentForm.greeting !== agentData.greeting);

  if (loadingAgent || loadingPhone) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2Icon
          className="animate-spin text-indigo-600"
          size={32}
          weight="bold"
        />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 relative">
      <CustomToast
        isVisible={notification.show}
        message={notification.msg}
        type={notification.type}
        onClose={() => setNotification((prev) => ({ ...prev, show: false }))}
      />

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold text-black tracking-tight">
            Settings
          </h1>
          <p className="text-gray-400 text-[13px] font-medium font-sans">
            Configure MIRA&apos;s identity and connectivity.
          </p>
        </div>

        {activeTab === "agent" && (
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="border-gray-200 text-gray-600 hover:bg-gray-50 rounded-xl"
              onClick={() => resetAgentMutation.mutate()}
              disabled={resetAgentMutation.isPending}
            >
              <RotateCcwIcon
                size={16}
                weight="bold"
                className={`mr-2 ${resetAgentMutation.isPending ? "animate-spin" : ""}`}
              />
              Reset
            </Button>
            <Button
              className="bg-[#1A237E] hover:bg-indigo-900 disabled:opacity-50 rounded-xl px-6 border border-indigo-950"
              disabled={!hasChanges || updateAgentMutation.isPending}
              onClick={() => updateAgentMutation.mutate(agentForm)}
            >
              {updateAgentMutation.isPending ? (
                <Loader2Icon
                  size={16}
                  weight="bold"
                  className="animate-spin mr-2"
                />
              ) : (
                <SaveIcon size={16} weight="duotone" className="mr-2" />
              )}
              Save Changes
            </Button>
          </div>
        )}
      </header>

      {/* Tabs */}
      <div className="flex gap-8 border-b border-gray-100">
        {[
          { id: "agent", label: "AI Agent (MIRA)", icon: BotIcon },
          { id: "phone", label: "Telephony", icon: PhoneIcon },
          { id: "calendar", label: "Calendar", icon: CalendarIcon },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            className={`flex items-center gap-2 px-1 py-4 border-b-2 transition-all font-semibold text-sm ${
              activeTab === tab.id
                ? "border-[#1A237E] text-[#1A237E]"
                : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
          >
            <tab.icon size={18} weight="duotone" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* AGENT PANEL */}
      {activeTab === "agent" && agentData && (
        <div className="bg-white rounded-4xl border border-gray-200 p-8 space-y-8 animate-in fade-in zoom-in-95">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-xs font-semibold uppercase tracking-widest text-gray-400 px-1">
                Identity Name
              </label>
              <input
                value={agentForm.agent_name ?? ""}
                onChange={(e) =>
                  setAgentForm({ ...agentForm, agent_name: e.target.value })
                }
                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="space-y-3">
              <label className="text-xs font-semibold uppercase tracking-widest text-gray-400 px-1">
                Vocal Persona
              </label>
              <Select
                options={agentData.available_voice_styles.map(
                  (style: string) => ({
                    label: style.charAt(0).toUpperCase() + style.slice(1),
                    value: style,
                  })
                )}
                value={agentForm.voice_style ?? ""}
                onChange={(val) =>
                  setAgentForm({ ...agentForm, voice_style: val })
                }
                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black cursor-pointer flex justify-between items-center transition-all outline-none"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-semibold uppercase tracking-widest text-gray-400 px-1 flex items-center gap-2">
              Initial Greeting
            </label>
            <textarea
              value={agentForm.greeting ?? ""}
              rows={4}
              onChange={(e) =>
                setAgentForm({ ...agentForm, greeting: e.target.value })
              }
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 resize-none font-medium"
              placeholder="How should MIRA introduce itself?"
            />
          </div>
        </div>
      )}

      {/* TELEPHONY PANEL */}
      {activeTab === "phone" && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Active Number Status */}
              <div className="bg-white rounded-4xl border border-gray-200 p-8">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Active Number
                  </h3>
                  <div
                    className={`px-3 py-1 rounded-full text-[10px] font-semibold uppercase ${phoneStatus?.enabled ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
                  >
                    {phoneStatus?.status || "Inactive"}
                  </div>
                </div>

                {phoneStatus?.phone_number ? (
                  <div className="flex items-center justify-between p-6 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                    <div className="flex items-center gap-4">
                      <div className="bg-white p-3 rounded-2xl border border-gray-200 text-indigo-600">
                        <HashIcon size={24} weight="duotone" />
                      </div>
                      <div>
                        <p className="text-2xl font-mono font-semibold text-gray-900">
                          {phoneStatus.phone_number}
                        </p>
                        <p className="text-xs text-gray-400">
                          Provisioned:{" "}
                          {new Date(
                            phoneStatus.provisioned_at
                          ).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      className="text-red-500 border-red-100 hover:bg-red-50"
                      onClick={() => disablePhoneMutation.mutate()}
                      disabled={disablePhoneMutation.isPending}
                    >
                      {disablePhoneMutation.isPending ? (
                        <Loader2Icon
                          className="animate-spin"
                          size={16}
                          weight="bold"
                        />
                      ) : (
                        "Disable Line"
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-10 border-2 border-dashed border-gray-100 rounded-3xl bg-gray-50/50">
                    <p className="text-gray-500 mb-4 text-sm font-medium">
                      No active phone line detected.
                    </p>
                    <Button
                      onClick={() => setIsProvisionModalOpen(true)}
                      className="bg-[#1A237E] rounded-xl"
                    >
                      <PlusIcon size={18} weight="bold" className="mr-2" />{" "}
                      Direct Provision
                    </Button>
                  </div>
                )}
              </div>

              {/* Inline Search / Browse Numbers */}
              <div className="bg-white rounded-4xl border border-gray-200 p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Available Numbers
                  </h3>
                  <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
                    <SearchIcon
                      size={16}
                      weight="bold"
                      className="text-gray-400 ml-2"
                    />
                    <input
                      maxLength={3}
                      value={areaCode}
                      onChange={(e) => setAreaCode(e.target.value)}
                      placeholder="Area Code (e.g. 212)"
                      className="w-40 p-2 bg-white rounded-xl border border-gray-200 text-sm font-semibold text-indigo-600 focus:ring-2 focus:ring-indigo-500 placeholder:text-gray-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-100 overflow-y-auto pr-2 custom-scrollbar">
                  {isSearching ? (
                    <div className="col-span-full py-12 flex flex-col items-center text-gray-400">
                      <Loader2Icon
                        className="animate-spin mb-2"
                        weight="bold"
                      />
                      <p className="text-xs">Searching carrier network...</p>
                    </div>
                  ) : availableNumbers?.numbers.length ? (
                    availableNumbers.numbers.map((num: AvailableNumber) => (
                      <div
                        key={num.phone_number}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-transparent hover:border-indigo-100 transition-all group"
                      >
                        <div>
                          <p className="font-semibold text-gray-900 font-mono">
                            {num.friendly_name}
                          </p>
                          <p className="text-[10px] text-gray-400 uppercase tracking-tighter">
                            {num.locality}, {num.region}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          className="bg-white text-[#1A237E] border border-gray-200 hover:bg-[#1A237E] hover:text-white font-semibold"
                          onClick={() =>
                            provisionMutation.mutate(num.phone_number)
                          }
                          disabled={provisionMutation.isPending}
                        >
                          Select
                        </Button>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full py-12 text-center border-2 border-dashed border-gray-50 rounded-3xl">
                      <div className="bg-gray-100 inline-block p-4 rounded-full mb-3 text-gray-300">
                        <PhoneIcon size={32} weight="duotone" />
                      </div>
                      <p className="text-gray-400 text-sm">
                        Enter a 3-digit area code above to browse available
                        numbers.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar Column: Security & Metadata */}
            <div className="space-y-6">
              <div className="bg-[#1A237E] rounded-4xl p-8 text-white flex flex-col min-h-87.5">
                <div className="bg-indigo-400/20 w-fit p-3 rounded-2xl mb-6">
                  <ShieldAlertIcon
                    className="text-indigo-200"
                    size={32}
                    weight="duotone"
                  />
                </div>
                <h4 className="text-xl font-semibold mb-4">
                  Telephony Security
                </h4>
                <p className="text-indigo-100 text-sm leading-relaxed">
                  MIRA handles voice signaling via secure SIP trunks. Your
                  encryption keys and keystore certificates are stored in:
                </p>
                <div className="mt-4 p-3 bg-white/5 rounded-2xl border border-white/10 font-mono text-xs text-indigo-200">
                  ~/MiraAI/secret/keystore.jks
                </div>
                <div className="mt-auto pt-6 border-t border-indigo-400/30">
                  <p className="text-[10px] uppercase tracking-widest text-indigo-300 font-semibold">
                    Privacy Standard
                  </p>
                  <p className="text-xs text-indigo-200 font-medium">
                    FIPS 140-2 Compliant
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CALENDAR PANEL */}
      {activeTab === "calendar" && <CalendarIntegrationTab />}

      {/* Manual Provision Modal (Fallback) */}
      {isProvisionModalOpen && (
        <div className="fixed inset-0 z-110 flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
          <div className="bg-white rounded-[40px] w-full max-w-xl overflow-hidden border border-gray-200">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center">
              <h3 className="font-semibold text-[#1A237E]">
                Direct Provisioning
              </h3>
              <button
                onClick={() => setIsProvisionModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <XIcon size={20} weight="bold" />
              </button>
            </div>
            <div className="p-8 space-y-6">
              <p className="text-sm text-gray-500">
                Enter a specific E.164 formatted number you wish to provision.
              </p>
              <input
                className="w-full p-5 bg-gray-50 rounded-2xl text-xl font-mono font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="+1..."
                value={targetNumber}
                onChange={(e) => setTargetNumber(e.target.value)}
              />
              <Button
                className="w-full py-6 bg-[#1A237E] text-lg font-semibold"
                onClick={() => provisionMutation.mutate(targetNumber)}
                disabled={provisionMutation.isPending}
              >
                {provisionMutation.isPending ? (
                  <Loader2Icon className="animate-spin mr-2" weight="bold" />
                ) : (
                  "Verify & Provision"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
