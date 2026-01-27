"use client";
import React from "react";
import { Activity, CheckCircle2, BarChart2, Globe, Check } from "lucide-react";
import { motion } from "framer-motion";

const fadeIn = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export default function Features() {
  return (
    <section id="features" className="py-24 max-w-7xl mx-auto px-6">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
        variants={fadeIn}
        className="mb-16 max-w-3xl"
      >
        <h2 className="text-3xl md:text-5xl font-semibold tracking-tighter mb-6 text-neutral-900">
          Everything you need to <br />
          elevate patient care.
        </h2>
        <p className="text-neutral-500 text-lg">
          One intelligent platform to manage care coordination, risk, and
          communication. Mira AI turns data into actionable care.
        </p>
      </motion.div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-6 grid-rows-[auto_auto]"
      >
        {/* Feature 1: AI Analysis (Large) */}
        <motion.div
          variants={fadeIn}
          className="md:col-span-6 lg:col-span-8 bg-neutral-900 rounded-[32px] p-8 md:p-12 relative overflow-hidden group"
        >
          <div className="relative z-10 max-w-md">
            <div className="w-12 h-12 rounded-full bg-neutral-800 flex items-center justify-center mb-6 text-bio-lime border border-neutral-700">
              <Activity size={24} />
            </div>
            <h3 className="text-2xl font-semibold text-white mb-4 tracking-tight">
              AI-Powered Risk Analysis
            </h3>
            <p className="text-neutral-400 leading-relaxed mb-8">
              Continuously monitor patient data to identify risks before they
              escalate. Our AI analyzes patterns to provide early warning
              signals to care teams.
            </p>
          </div>
          {/* Visual Decoration */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Activity size={200} className="text-bio-lime" />
          </div>
        </motion.div>

        {/* Feature 2: Task Management (Tall) */}
        <motion.div
          variants={fadeIn}
          className="md:col-span-6 lg:col-span-4 bg-white border border-neutral-200 rounded-[32px] p-8 relative overflow-hidden group hover:shadow-lg transition-all duration-300"
        >
          <div className="relative z-10 h-full flex flex-col">
            <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mb-6 text-neutral-900">
              <CheckCircle2 size={24} />
            </div>
            <h3 className="text-xl font-semibold text-neutral-900 mb-2 tracking-tight">
              Smart Tasks
            </h3>
            <p className="text-neutral-500 text-sm leading-relaxed mb-6">
              Automated task prioritization ensuring nothing slips through the
              cracks.
            </p>

            <div className="mt-auto self-center bg-white p-4 rounded-xl shadow-sm border border-neutral-100 group-hover:scale-105 transition-transform duration-300 w-full">
              <div className="flex gap-2 items-center mb-2">
                <div className="w-4 h-4 rounded-full border border-neutral-300"></div>
                <div className="h-2 w-3/4 bg-neutral-200 rounded"></div>
              </div>
              <div className="flex gap-2 items-center mb-2">
                <div className="w-4 h-4 rounded-full border border-neutral-300"></div>
                <div className="h-2 w-1/2 bg-neutral-200 rounded"></div>
              </div>
              <div className="flex gap-2 items-center">
                <CheckCircle2 size={16} className="text-bio-lime" />
                <div className="h-2 w-3/4 bg-neutral-200 rounded"></div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Feature 3: Analytics (Wide) */}
        <motion.div
          variants={fadeIn}
          className="md:col-span-6 lg:col-span-4 bg-bio-100/50 border border-bio-300/30 rounded-[32px] p-8 relative overflow-hidden group"
        >
          <div className="relative z-10">
            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mb-6 text-bio-900 shadow-sm">
              <BarChart2 size={24} />
            </div>
            <h3 className="text-xl font-semibold text-bio-900 mb-2 tracking-tight">
              Outcome Tracking
            </h3>
            <p className="text-bio-900/70 text-sm leading-relaxed mb-6">
              Real-time dashboards to visualize team performance and patient
              health trends.
            </p>

            {/* Chart Graphic */}
            <div className="flex items-end gap-2 h-24 mt-4 opacity-80">
              <div className="w-full bg-bio-300 rounded-t h-[30%] group-hover:h-[40%] transition-all duration-500"></div>
              <div className="w-full bg-bio-300 rounded-t h-[50%] group-hover:h-[60%] transition-all duration-500 delay-75"></div>
              <div className="w-full bg-bio-400 rounded-t h-[40%] group-hover:h-[50%] transition-all duration-500 delay-100"></div>
              <div className="w-full bg-bio-500 rounded-t h-[80%] group-hover:h-[90%] transition-all duration-500 delay-150"></div>
              <div className="w-full bg-bio-400 rounded-t h-[60%] group-hover:h-[70%] transition-all duration-500 delay-200"></div>
            </div>
          </div>
        </motion.div>

        {/* Feature 4: Integration */}
        <motion.div
          variants={fadeIn}
          className="md:col-span-6 lg:col-span-4 bg-white border border-neutral-200 rounded-[32px] p-8 relative overflow-hidden group hover:shadow-lg transition-all duration-300"
        >
          <div className="relative z-10">
            <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mb-6 text-neutral-900">
              <Globe size={24} />
            </div>
            <h3 className="text-xl font-semibold text-neutral-900 mb-2 tracking-tight">
              Seamless Integration
            </h3>
            <p className="text-neutral-500 text-sm leading-relaxed">
              Connects with your existing EHR/EMR systems instantly. No data
              silos.
            </p>
            <div className="mt-6 flex justify-center">
              <button className="px-4 py-2 bg-neutral-900 text-white rounded-lg text-xs font-semibold flex items-center gap-2 group-hover:bg-bio-lime group-hover:text-neutral-900 transition-colors">
                View Integrations
              </button>
            </div>
          </div>
        </motion.div>

        {/* Feature 5: Security (Special) */}
        <motion.div
          variants={fadeIn}
          className="md:col-span-12 lg:col-span-4 bg-gradient-to-br from-neutral-100 to-white border border-neutral-200 rounded-[32px] p-8 relative overflow-hidden"
        >
          <div className="relative z-10">
            <div className="w-12 h-12 rounded-full bg-neutral-900 flex items-center justify-center mb-6 text-bio-lime">
              <CheckCircle2 size={24} />
            </div>
            <h3 className="text-xl font-semibold text-neutral-900 mb-2 tracking-tight">
              HIPAA Compliant
            </h3>
            <p className="text-neutral-500 text-sm leading-relaxed mb-4">
              Enterprise-grade security ensuring your patient data is always
              protected.
            </p>
            <ul className="space-y-2 text-sm text-neutral-600">
              <li className="flex items-center gap-2">
                <Check size={16} className="text-bio-500" /> End-to-end
                encryption
              </li>
              <li className="flex items-center gap-2">
                <Check size={16} className="text-bio-500" /> SOC2 Certified
              </li>
              <li className="flex items-center gap-2">
                <Check size={16} className="text-bio-500" /> 99.9% Uptime SLA
              </li>
            </ul>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
