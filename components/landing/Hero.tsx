"use client";
import React from "react";
import {
  TrendingUp,
  LayoutDashboard,
  Users,
  Activity,
  Calendar,
  Settings,
  Bell,
  CheckCircle2,
} from "lucide-react";
import { motion, Variants } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

export default function Hero() {
  return (
    <header className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
      <div className="absolute inset-0 bg-grid z-0 pointer-events-none h-full w-full"></div>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-bio-lime/20 blur-[120px] rounded-full z-0 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <motion.div
            variants={fadeInUp}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-neutral-200 shadow-sm mb-8 mx-auto"
          >
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-bio-lime opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[hsl(74,100%,50%)]"></span>
            </span>
            <span className="text-xs font-medium text-neutral-600 uppercase tracking-wide">
              AI-Powered Care Coordination
            </span>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-5xl md:text-7xl lg:text-8xl font-semibold tracking-tighter leading-[0.95] mb-8 text-neutral-900 max-w-5xl mx-auto"
          >
            Act Early.{" "}
            <span className="relative inline-block">
              Care Smarter
              <svg
                className="absolute w-full h-3 bottom-0 left-0 text-bio-lime -z-10"
                viewBox="0 0 100 10"
                preserveAspectRatio="none"
              >
                <motion.path
                  d="M0 5 Q 50 10 100 5"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, delay: 0.5 }}
                ></motion.path>
              </svg>
            </span>
            .
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-lg md:text-xl text-neutral-500 max-w-2xl mx-auto mb-10 leading-relaxed font-normal"
          >
            The intelligent platform that empowers care teams to connect & grow.
            Identify risks, manage tasks, and improve patient outcomes.
          </motion.p>

          <motion.div
            variants={fadeInUp}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/signup"
              className="w-full sm:w-auto px-8 py-4 bg-neutral-900 text-white font-medium rounded-xl hover:bg-neutral-800 transition-all flex items-center justify-center gap-2 group shadow-lg shadow-neutral-900/10"
            >
              Start Free Pilot
            </Link>
            <Link
              href="#how-it-works"
              className="w-full sm:w-auto px-8 py-4 bg-white text-neutral-900 font-medium rounded-xl border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 transition-all flex items-center justify-center gap-2"
            >
              View Demo
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Desktop Dashboard Mockup */}
      <motion.div
        initial={{ opacity: 0, y: 100, rotateX: 10 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
        className="mt-20 relative max-w-6xl mx-auto h-[600px] perspective-1000 px-4"
      >
        <div className="absolute left-1/2 top-0 -translate-x-1/2 w-full h-full bg-white rounded-xl border border-neutral-200 shadow-2xl overflow-hidden flex flex-col hover:translate-y-[-10px] transition-transform duration-500">
          {/* Browser Window Header */}
          <div className="h-10 bg-neutral-100 border-b border-neutral-200 flex items-center px-4 gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
              <div className="w-3 h-3 rounded-full bg-green-400"></div>
            </div>
            <div className="ml-4 flex-1 bg-white h-6 rounded-md border border-neutral-200 text-[10px] flex items-center px-2 text-neutral-400">
              mira.ai/dashboard
            </div>
          </div>

          {/* Dashboard Layout */}
          <div className="flex-1 flex overflow-hidden">
            {/* Sidebar */}
            <div className="w-64 bg-neutral-900 text-neutral-400 p-4 hidden md:flex flex-col gap-1">
              <div className="mb-8 px-2 flex items-center gap-2 text-white font-semibold tracking-tighter">
                <div className="w-6 h-6 bg-bio-lime rounded-md"></div>
                mira.ai
              </div>

              <div className="px-3 py-2 bg-white/10 text-white rounded-lg flex items-center gap-3 cursor-pointer">
                <LayoutDashboard size={18} />
                <span className="text-sm font-medium">Dashboard</span>
              </div>
              <div className="px-3 py-2 hover:bg-white/5 rounded-lg flex items-center gap-3 cursor-pointer transition-colors">
                <Users size={18} />
                <span className="text-sm font-medium">Patients</span>
              </div>
              <div className="px-3 py-2 hover:bg-white/5 rounded-lg flex items-center gap-3 cursor-pointer transition-colors">
                <Activity size={18} />
                <span className="text-sm font-medium">Care Plans</span>
              </div>
              <div className="px-3 py-2 hover:bg-white/5 rounded-lg flex items-center gap-3 cursor-pointer transition-colors">
                <Calendar size={18} />
                <span className="text-sm font-medium">Schedule</span>
              </div>

              <div className="mt-auto pt-4 border-t border-white/10">
                <div className="px-3 py-2 hover:bg-white/5 rounded-lg flex items-center gap-3 cursor-pointer transition-colors">
                  <Settings size={18} />
                  <span className="text-sm font-medium">Settings</span>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 bg-neutral-50 p-6 overflow-hidden flex flex-col">
              {/* Header */}
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-neutral-900">
                    Good Morning, Dr. Sarah
                  </h2>
                  <p className="text-sm text-neutral-500">
                    Here's what needs your attention today.
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Bell size={20} className="text-neutral-500" />
                    <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-neutral-50"></div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-neutral-200 border border-neutral-300"></div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-4 gap-4 mb-8">
                {[
                  {
                    label: "Active Patients",
                    val: "1,248",
                    change: "+12%",
                    up: true,
                  },
                  { label: "Tasks Due", val: "24", change: "-5%", up: true },
                  {
                    label: "High Risk",
                    val: "12",
                    change: "+2",
                    up: false,
                    changeColor: "text-red-500",
                  },
                  {
                    label: "Care Plans",
                    val: "85%",
                    change: "Completion",
                    up: true,
                  },
                ].map((s, i) => (
                  <div
                    key={i}
                    className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm"
                  >
                    <p className="text-xs text-neutral-500 font-medium mb-1">
                      {s.label}
                    </p>
                    <div className="flex items-end justify-between">
                      <span className="text-2xl font-bold text-neutral-900">
                        {s.val}
                      </span>
                      <span
                        className={`text-xs font-medium ${s.changeColor || "text-green-500"}`}
                      >
                        {s.change}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recent Alerts / Table Mock */}
              <div className="bg-white rounded-xl border border-neutral-200 shadow-sm flex-1 p-6 relative overflow-hidden">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-semibold text-neutral-900">
                    Priority Alerts
                  </h3>
                  <button className="text-xs font-medium text-neutral-500 hover:text-neutral-900">
                    View All
                  </button>
                </div>
                <div className="space-y-4">
                  {[1, 2, 3].map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-4 p-3 hover:bg-neutral-50 rounded-lg transition-colors border border-transparent hover:border-neutral-100 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center font-bold text-xs text-neutral-600">
                        JD
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <p className="text-sm font-medium text-neutral-900">
                            John Doe
                          </p>
                          <span className="text-xs text-neutral-400">
                            2m ago
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500">
                          Blood pressure spike reported. Requires immediate
                          review.
                        </p>
                      </div>
                      <div className="w-2 h-2 rounded-full bg-red-500"></div>
                    </div>
                  ))}
                </div>

                {/* Gradient Overlay to imply more content */}
                <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-white to-transparent"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Elements mimicking the original landing page style */}

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="absolute -right-12 top-20 w-48 glass-card p-4 rounded-2xl animate-float hidden lg:block"
          style={{ animationDelay: "1s" }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-1.5 bg-green-100 rounded-lg text-green-600">
              <TrendingUp size={16} />
            </div>
            <div>
              <p className="text-xs text-neutral-500 font-medium">Efficiency</p>
              <p className="text-lg font-bold tracking-tight">+45%</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="absolute -left-12 bottom-40 w-56 glass-card p-4 rounded-2xl animate-float hidden lg:block"
          style={{ animationDelay: "2s" }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white border border-neutral-200 flex items-center justify-center shadow-sm">
              <CheckCircle2
                className="text-bio-lime fill-neutral-900"
                size={24}
              />
            </div>
            <div>
              <p className="text-sm font-semibold text-neutral-900">
                Task Completed
              </p>
              <p className="text-xs text-neutral-500">
                Dr. Smith approved plan
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </header>
  );
}
