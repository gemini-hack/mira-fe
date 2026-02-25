"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
  RefreshCw,
  AlertCircle,
  X,
  Lock,
  Globe,
  Server,
  Database,
  CheckCircle2,
  ListRestart,
  Users,
  Settings2,
  Info,
  Power,
  PowerOff,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";
import {
  ehrApi,
  EhrConnectRequest,
  SyncRequest,
} from "@/app/lib/api/ehr-integration";
import { Select } from "@/components/ui/select";

// Updated interface to match actual API response
interface EhrStatusResponse {
  status: string;
  status_code: number;
  message: string;
  data: {
    connected: boolean;
    ehr_type: string | null;
    last_sync: string | null;
    patients_synced: number;
    sync_frequency: string;
    next_scheduled_sync: string | null;
  };
}

interface SupportedSystem {
  id: string;
  name: string;
  full_name: string;
  description: string;
  database_type: string;
  supported_versions: string[];
}

interface SupportedSystemsResponse {
  status: string;
  status_code: number;
  message: string;
  data: {
    systems: SupportedSystem[];
  };
}

export default function EHRIntegrationPage() {
  const [status, setStatus] = useState<EhrStatusResponse | null>(null);
  const [systems, setSystems] = useState<SupportedSystem[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [flaggedIssues, setFlaggedIssues] = useState<string[]>([]);

  // Modals state
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);

  // Connection Form State
  const [formData, setFormData] = useState<EhrConnectRequest>({
    ehr_type: "LAMIS",
    host: "",
    port: 5432,
    database: "",
    username: "",
    password: "",
    use_ssl: true,
  });

  // Sync Configuration State
  const [syncConfig, setSyncConfig] = useState<SyncRequest>({
    demo_mode: true,
    patient_count: 5,
  });

  const fetchData = useCallback(async () => {
    try {
      const [statusRes, systemsRes] = await Promise.all([
        ehrApi.getStatus(),
        ehrApi.getSupportedSystems(),
      ]);

      setStatus(statusRes as unknown as EhrStatusResponse);

      const systemsResponse = systemsRes as unknown as SupportedSystemsResponse;
      setSystems(systemsResponse?.data?.systems || []);
    } catch (err) {
      const errorDetail = err as { status?: number; message?: string };
      if (errorDetail.status === 401) {
        setError("Unauthorized (401): Please check your login session.");
      } else {
        setError("Failed to load EHR configuration.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : name === "port"
            ? parseInt(value) || 0
            : value,
    }));
  };

  const handleConnectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const connectionToast = toast.loading("Verifying database credentials...");

    try {
      await ehrApi.connect(formData);

      toast.success("EHR Connected Successfully!", { id: connectionToast });
      setIsConnectModalOpen(false);

      setTimeout(async () => {
        await fetchData();
      }, 500);
    } catch (err) {
      const errorDetail = err as {
        data?: { detail?: string | Array<{ msg: string }> };
      };
      const detail = errorDetail.data?.detail;
      const msg = Array.isArray(detail)
        ? `${detail[0].msg}`
        : typeof detail === "string"
          ? detail
          : "Connection failed.";
      toast.error(msg, { id: connectionToast });
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSyncSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSyncing(true);
    setIsSyncModalOpen(false);
    const syncToast = toast.loading("Syncing patients from EHR...");

    try {
      const response = await ehrApi.triggerSync(syncConfig);

      if (response.status === "success") {
        toast.success(
          `Sync Complete: ${response.data.patients_imported} patients imported`,
          {
            id: syncToast,
            duration: 5000,
          }
        );
        setFlaggedIssues(response.data.issues_flagged || []);
        await fetchData();
      }
    } catch {
      toast.error("Sync failed. Check database connection.", { id: syncToast });
    } finally {
      setSyncing(false);
    }
  };

  const isConnected = status?.data?.connected ?? false;
  const connectedSystem = status?.data?.ehr_type ?? "Unknown";
  const lastSync = status?.data?.last_sync;
  const patientsSynced = status?.data?.patients_synced ?? 0;

  if (loading && !isConnectModalOpen && !isSyncModalOpen)
    return (
      <div className="flex items-center justify-center min-h-100">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );

  return (
    <div className="max-w-5xl mx-auto p-8 space-y-8">
      <Toaster position="top-right" />

      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-[28px] font-semibold text-black tracking-tight">
            EHR Integration
          </h1>
          <p className="text-gray-400 text-[13px] font-medium font-sans">
            Securely link your clinical database from your secret folder.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isConnected ? (
            <div className="flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full border border-green-200">
              <Power className="w-4 h-4" />
              <span className="text-sm font-medium">Connected</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-gray-100 text-gray-600 px-4 py-2 rounded-full border border-gray-200">
              <PowerOff className="w-4 h-4" />
              <span className="text-sm font-medium">Not Connected</span>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600">
          <AlertCircle className="w-5 h-5" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-4xl p-8">
        <div className="flex items-start justify-between relative z-10">
          <div className="flex gap-6 items-center">
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isConnected ? "bg-green-50" : "bg-blue-50"}`}
            >
              <Database
                className={`w-8 h-8 ${isConnected ? "text-green-600" : "text-blue-600"}`}
              />
            </div>
            <div>
              <h2 className="text-xl font-semibold flex items-center gap-2">
                {isConnected
                  ? `Connected: ${connectedSystem}`
                  : "No EHR Connected"}
                {isConnected && (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                )}
              </h2>
              <p className="text-gray-400 text-sm">
                {lastSync
                  ? `Last sync: ${new Date(lastSync).toLocaleString()} • ${patientsSynced} patients synced`
                  : "Bridge your patient data to start monitoring."}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            {isConnected ? (
              <button
                onClick={() => setIsSyncModalOpen(true)}
                disabled={syncing}
                className="bg-black text-white px-8 py-3 rounded-full font-medium hover:bg-gray-800 transition-all flex items-center gap-2 disabled:opacity-50 border border-gray-800"
              >
                {syncing ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <ListRestart className="w-4 h-4" />
                )}
                Sync Patients
              </button>
            ) : (
              <button
                onClick={() => setIsConnectModalOpen(true)}
                className="bg-blue-600 text-white px-8 py-3 rounded-full font-medium hover:bg-blue-700 transition-all border border-blue-700"
              >
                Setup Connection
              </button>
            )}
          </div>
        </div>
      </div>

      {flaggedIssues.length > 0 && (
        <div className="bg-amber-50 border border-amber-100 rounded-3xl p-6 space-y-4 animate-in fade-in slide-in-from-top-4">
          <h3 className="font-semibold text-amber-900 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" /> Flagged Clinical Issues
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {flaggedIssues.map((issue, idx) => (
              <div
                key={idx}
                className="bg-white/60 p-3 rounded-xl border border-amber-200/50 text-sm text-amber-800"
              >
                {issue}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-50/50 border border-gray-100 rounded-4xl p-8">
          <h3 className="font-semibold mb-6 flex items-center gap-2 text-gray-700">
            <Database className="w-5 h-5" />
            Supported Systems
          </h3>
          <div className="space-y-3">
            {systems.length > 0 ? (
              systems.map((sys) => (
                <div
                  key={sys.id}
                  className="bg-white border border-gray-100 rounded-2xl p-4 group hover:border-blue-200 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-gray-900">
                          {sys.name}
                        </h4>
                        <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                          {sys.database_type}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mb-2">
                        {sys.description}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <span>
                          Versions: {sys.supported_versions.join(", ")}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors shrink-0 mt-1" />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-sm text-center py-4">
                No systems available
              </p>
            )}
          </div>
        </div>

        <div className="bg-blue-600 rounded-4xl p-8 text-white relative overflow-hidden">
          <ShieldCheck className="w-12 h-12 mb-6 opacity-80" />
          <h3 className="text-xl font-semibold mb-3">
            Enterprise Grade Security
          </h3>
          <p className="text-blue-100 text-sm leading-relaxed mb-6">
            All data transfers are HIPAA compliant and encrypted using AES-256
            at rest. We never store your EHR master credentials in our database.
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>End-to-end encryption</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>HIPAA compliant infrastructure</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>SOC 2 Type II certified</span>
            </div>
          </div>

          <div className="absolute bottom-0 right-0 opacity-10 transform translate-x-4 translate-y-4">
            <ShieldCheck size={160} />
          </div>
        </div>
      </div>

      {isSyncModalOpen && (
        <div className="fixed inset-0 z-110 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-md"
            onClick={() => setIsSyncModalOpen(false)}
          />
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-10 relative border border-gray-200">
            <button
              onClick={() => setIsSyncModalOpen(false)}
              className="absolute top-8 right-8 p-2 hover:bg-gray-100 rounded-full"
            >
              <X size={20} />
            </button>

            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6">
              <Users className="text-blue-600 w-8 h-8" />
            </div>

            <h3 className="text-2xl font-semibold mb-1">Sync Patients</h3>
            <p className="text-gray-500 text-sm mb-8">
              Configure your synchronization parameters.
            </p>

            <form onSubmit={handleSyncSubmit} className="space-y-6">
              <div>
                <label className="text-xs font-medium uppercase tracking-widest text-gray-400 block mb-2 items-center justify-between">
                  Number of Patients
                  <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded text-[10px] ml-2">
                    {syncConfig.patient_count}
                  </span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={syncConfig.patient_count}
                  onChange={(e) =>
                    setSyncConfig((p) => ({
                      ...p,
                      patient_count: parseInt(e.target.value),
                    }))
                  }
                  className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-white p-2 rounded-lg border border-gray-100">
                    <Settings2 className="w-4 h-4 text-gray-400" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">
                    Demo Mode
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSyncConfig((p) => ({ ...p, demo_mode: !p.demo_mode }))
                  }
                  className={`w-12 h-6 rounded-full transition-colors relative ${syncConfig.demo_mode ? "bg-blue-600" : "bg-gray-300"}`}
                >
                  <div
                    className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${syncConfig.demo_mode ? "translate-x-6" : ""}`}
                  />
                </button>
              </div>

              <div className="flex items-start gap-3 p-4 bg-blue-50/50 rounded-2xl text-[11px] text-blue-800 leading-relaxed">
                <span className="shrink-0 mt-0.5">
                  <Info className="w-4 h-4" />
                </span>
                <span>
                  Demo mode generates mock clinical data. Turn off to query your
                  real <code className="font-medium">{connectedSystem}</code>{" "}
                  database.
                </span>
              </div>

              <button
                type="submit"
                className="w-full bg-black text-white py-4 rounded-2xl font-medium hover:bg-gray-800 transition-all"
              >
                Start Syncing
              </button>
            </form>
          </div>
        </div>
      )}

      {isConnectModalOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-md"
            onClick={() => setIsConnectModalOpen(false)}
          />
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl p-10 relative border border-gray-200 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsConnectModalOpen(false)}
              className="absolute top-8 right-8 p-2 hover:bg-gray-100 rounded-full"
            >
              <X size={20} />
            </button>
            <h3 className="text-2xl font-semibold mb-1">
              Database Credentials
            </h3>
            <p className="text-gray-500 text-sm mb-8">
              Pull these from your{" "}
              <code className="bg-gray-100 px-1 rounded">/secret</code> folder.
            </p>

            <form
              onSubmit={handleConnectSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              <div className="md:col-span-2">
                <label className="text-xs font-medium uppercase tracking-widest text-gray-400 block mb-2">
                  EHR Provider
                </label>
                <Select
                  options={
                    systems.length > 0
                      ? systems.map((sys) => ({
                          label: `${sys.name} - ${sys.full_name}`,
                          value: sys.id.toUpperCase(),
                        }))
                      : [{ label: "LAMIS (Standard)", value: "LAMIS" }]
                  }
                  value={formData.ehr_type || "LAMIS"}
                  onChange={(val) =>
                    handleInputChange({
                      target: { name: "ehr_type", value: val },
                    } as React.ChangeEvent<HTMLSelectElement>)
                  }
                  className="w-full bg-gray-50 border border-gray-100 text-gray-700 font-medium rounded-2xl px-4 py-3 focus:ring-2 focus:ring-gray-200 outline-none flex justify-between items-center cursor-pointer"
                />
              </div>

              <div>
                <label className="text-xs font-medium uppercase tracking-widest text-gray-400 block mb-2">
                  Host Address
                </label>
                <div className="relative">
                  <Globe className="absolute left-4 top-3.5 w-4 h-4 text-gray-300" />
                  <input
                    name="host"
                    required
                    placeholder="localhost"
                    value={formData.host}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium uppercase tracking-widest text-gray-400 block mb-2">
                  Port
                </label>
                <input
                  name="port"
                  type="number"
                  required
                  value={formData.port}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-medium uppercase tracking-widest text-gray-400 block mb-2">
                  Database Name
                </label>
                <div className="relative">
                  <Server className="absolute left-4 top-3.5 w-4 h-4 text-gray-300" />
                  <input
                    name="database"
                    required
                    placeholder="mira_db"
                    value={formData.database}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium uppercase tracking-widest text-gray-400 block mb-2">
                  Username
                </label>
                <input
                  name="username"
                  required
                  value={formData.username}
                  onChange={handleInputChange}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="text-xs font-medium uppercase tracking-widest text-gray-400 block mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 w-4 h-4 text-gray-300" />
                  <input
                    name="password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="md:col-span-2 flex items-center gap-3 bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
                <input
                  type="checkbox"
                  name="use_ssl"
                  checked={formData.use_ssl}
                  onChange={handleInputChange}
                  className="w-5 h-5 rounded accent-blue-600"
                />
                <label className="text-sm font-medium text-blue-900">
                  Enforce SSL Encryption
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="md:col-span-2 bg-black text-white py-4 rounded-2xl font-medium hover:bg-gray-800 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  "Establish Connection"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
