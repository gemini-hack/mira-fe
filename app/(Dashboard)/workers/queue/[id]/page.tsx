"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Activity,
  MoreVertical,
  ShieldAlert,
  Calendar,
  Zap,
  Smartphone,
  CheckCircle,
  Clock,
} from "lucide-react";

const PATIENT_DATA = {
  id: "PAT-8821",
  assignedTo: "Sarah Jenkins",
  ehrId: "EHR-NY-9901",
  viralLoad: "1250 c/mL",
  vlTarget: "<20",
  lastVisit: "2024-10-12",
  visitType: "In-clinic",
  ehrStatus: "Synced",
  syncDate: "2024-11-20",
  preference: "SMS",
  prefStatus: "Verified",
};

const TIMELINE = [
  {
    event: "Regular follow-up visit",
    status: "Visit Logged",
    date: "2024-09-01",
    color: "bg-blue-400",
  },
  {
    event: "Lab result: Viral load elevated",
    status: "System Logged",
    date: "2024-10-12",
    color: "bg-red-400",
  },
];

export default function PatientDetailView() {
  const router = useRouter();
  return (
    <div
      className="max-w-5xl mx-auto p-6 bg-slate-50 min-h-screen font-sans"
      onClick={() => router.push("/workers")}
    >
      {/* Back Button */}
      <button className="flex items-center text-slate-500 text-sm font-semibold mb-6 hover:text-slate-800 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Content (Left) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Patient Profile Card */}
          <div className="bg-white rounded-4xl p-8 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-red-50 rounded-bl-4xl flex items-center justify-center">
              <ShieldAlert className="text-red-500 w-6 h-6" />
            </div>

            <div className="flex items-center gap-4 mb-8">
              <h1 className="text-4xl font-bold text-slate-900">
                {PATIENT_DATA.id}
              </h1>
              <span className="bg-red-50 text-red-500 text-[10px] font-black px-3 py-1 rounded-full border border-red-100 uppercase tracking-wider">
                High Risk Case
              </span>
            </div>

            <div className="flex items-center gap-2 text-slate-400 text-sm font-medium mb-8">
              Assigned to:{" "}
              <span className="text-indigo-600 font-bold">
                {PATIENT_DATA.assignedTo}
              </span>
              <span className="mx-1">•</span>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 bg-slate-100 rounded flex items-center justify-center">
                  <Activity className="w-3 h-3" />
                </div>
                {PATIENT_DATA.ehrId}
              </div>
              <div className="ml-auto flex gap-2">
                <button className="p-2 border border-slate-100 rounded-xl text-slate-400 hover:bg-slate-50">
                  <Activity className="w-4 h-4" />
                </button>
                <button className="p-2 border border-slate-100 rounded-xl text-slate-400 hover:bg-slate-50">
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-4 gap-4">
              {[
                {
                  label: "Viral Load",
                  value: PATIENT_DATA.viralLoad,
                  sub: `Target: ${PATIENT_DATA.vlTarget}`,
                },
                {
                  label: "Last Visit",
                  value: PATIENT_DATA.lastVisit,
                  sub: PATIENT_DATA.visitType,
                },
                {
                  label: "EHR Status",
                  value: PATIENT_DATA.ehrStatus,
                  sub: PATIENT_DATA.syncDate,
                },
                {
                  label: "Preference",
                  value: PATIENT_DATA.preference,
                  sub: PATIENT_DATA.prefStatus,
                },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100"
                >
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    {stat.label}
                  </p>
                  <p className="text-lg font-bold text-slate-800 leading-tight">
                    {stat.value}
                  </p>
                  <p className="text-[10px] font-medium text-slate-400 mt-1">
                    {stat.sub}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* AI Clinical Synthesis */}
          <div className="bg-linear-to-br from-indigo-600 to-indigo-500 rounded-4xl p-8 text-white relative overflow-hidden shadow-lg shadow-indigo-200">
            <div className="flex items-center gap-2 mb-6">
              <Zap className="w-5 h-5 fill-indigo-300 text-indigo-300" />
              <h2 className="text-sm font-black uppercase tracking-[0.2em]">
                AI Clinical Synthesis
              </h2>
            </div>
            <p className="text-lg font-medium leading-relaxed mb-8 opacity-95">
              Patient {PATIENT_DATA.id} is classified as high risk due to an
              unsuppressed viral load of 1250 copies/mL as of October 2024,
              indicating virologic failure following a recent follow-up visit in
              September.
            </p>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <p className="text-[10px] font-black uppercase tracking-widest mb-3 text-indigo-200">
                Recommended Action
              </p>
              <p className="text-sm font-bold leading-relaxed">
                Perform an urgent adherence counseling session, evaluate for
                potential drug resistance through genotype testing, and review
                the current antiretroviral therapy regimen for potential
                optimization.
              </p>
            </div>
          </div>

          {/* Timeline Section */}
          <div className="bg-white rounded-4xl p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-8">
              <Clock className="w-5 h-5 text-indigo-500" />
              <h2 className="text-lg font-bold text-slate-800">
                Engagement Timeline
              </h2>
            </div>
            <div className="space-y-8 relative before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-px before:bg-slate-100">
              {TIMELINE.map((item, i) => (
                <div
                  key={i}
                  className="relative pl-8 flex justify-between items-start"
                >
                  <div
                    className={`absolute left-0 top-1.5 w-4 h-4 rounded-full border-4 border-white ring-1 ring-slate-100 ${item.color}`}
                  />
                  <div>
                    <p className="font-bold text-slate-800 text-sm">
                      {item.event}
                    </p>
                    <p className="text-xs text-slate-400 font-medium">
                      {item.status}
                    </p>
                  </div>
                  <p className="text-[11px] font-bold text-slate-400 tracking-tighter uppercase">
                    {item.date}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Actions (Right) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-4xl p-8 shadow-sm sticky top-6">
            <h2 className="text-lg font-bold text-slate-800 mb-6">
              Patient Intervention
            </h2>

            <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-[20px] p-5 transition-all shadow-md shadow-indigo-100 mb-3 flex flex-col items-center">
              <div className="flex items-center gap-2 mb-1">
                <Smartphone className="w-4 h-4" />
                <span className="font-bold text-sm tracking-tight">
                  Initiate AI Outreach
                </span>
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest opacity-70">
                Execute via SMS
              </span>
            </button>

            <div className="grid grid-cols-2 gap-3 mb-8">
              <button className="flex items-center justify-center gap-2 bg-slate-50 text-slate-600 font-bold text-xs py-3 px-4 rounded-xl border border-slate-100 hover:bg-slate-100">
                <Calendar className="w-3 h-3" /> Schedule
              </button>
              <button className="flex items-center justify-center gap-2 bg-red-50 text-red-500 font-bold text-xs py-3 px-4 rounded-xl border border-red-100 hover:bg-red-100">
                <ShieldAlert className="w-3 h-3" /> Escalate
              </button>
            </div>

            <button className="w-full bg-[#EBFDFA] text-[#10B981] font-bold text-sm py-4 rounded-xl border border-[#D1FAE5] mb-8 flex items-center justify-center gap-2">
              <CheckCircle className="w-4 h-4" /> Mark Resolved (Sync EHR)
            </button>

            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                Hospital Notes
              </p>
              <p className="text-xs font-medium italic text-slate-500 leading-relaxed">
                &quot;Patient reported side effects from new regimen last
                quarter. Verify adherence barriers during MIRA call.&quot;
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
