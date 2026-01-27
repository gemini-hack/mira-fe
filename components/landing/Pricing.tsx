"use client";
import React from "react";
import { Check, X } from "lucide-react";
import { motion } from "framer-motion";

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

export default function Pricing() {
  return (
    <section id="pricing" className="py-24 max-w-7xl mx-auto px-6 relative">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={fadeInUp}
        className="relative overflow-hidden rounded-[32px] bg-neutral-900 ring-1 ring-neutral-800 p-6 sm:p-12 shadow-2xl"
      >
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-bio-lime/30 bg-bio-lime/10 px-3 py-1.5 text-xs font-medium text-bio-lime mb-4">
              Pricing Plans
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl text-white tracking-tighter font-semibold">
              Simple plans for every team
            </h2>
          </div>
          <p className="sm:text-base text-sm text-neutral-400 max-w-[42ch] mb-2">
            Start free. Scale when ready. Cancel anytime.
          </p>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {/* Free Plan */}
          <motion.div
            variants={fadeInUp}
            className="rounded-2xl border border-neutral-800 bg-neutral-800/40 p-8 hover:bg-neutral-800/60 transition-colors"
          >
            <h3 className="text-xl text-white tracking-tight font-semibold">
              Starter
            </h3>
            <p className="text-sm text-neutral-500 mt-1">For small clinics</p>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-4xl text-white tracking-tighter font-semibold">
                $0
              </span>
              <span className="text-sm text-neutral-500">/month</span>
            </div>
            <ul className="mt-8 space-y-4 text-sm text-neutral-400">
              <li className="flex items-center gap-3">
                <Check className="text-bio-lime" size={18} />
                <span>Basic analytics</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="text-bio-lime" size={18} />
                <span>Up to 5 patients</span>
              </li>
              <li className="flex items-center gap-3 opacity-50">
                <X className="text-neutral-600" size={18} />
                <span>Custom Integrations</span>
              </li>
            </ul>
            <a
              href="#"
              className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-white/10 hover:bg-white/15 text-white h-12 border border-white/10 text-sm font-medium transition-colors"
            >
              Get started
            </a>
          </motion.div>

          {/* Pro Plan (Highlighted) */}
          <motion.div
            variants={fadeInUp}
            className="bg-neutral-950 rounded-2xl p-8 relative border border-transparent"
          >
            {/* Animated Gradient Border */}
            <div
              className="absolute inset-0 rounded-2xl pointer-events-none z-[-1]"
              style={{
                background:
                  "linear-gradient(45deg, rgba(217, 255, 80, 0.2), rgba(217, 255, 80, 0.05), rgba(217, 255, 80, 0.2))",
                backgroundSize: "200% 200%",
                margin: "-1px",
                animation: "steam 20s linear infinite",
              }}
            ></div>
            <div
              className="absolute inset-0 rounded-2xl pointer-events-none z-[-2] blur-xl opacity-20"
              style={{
                background:
                  "linear-gradient(45deg, rgba(217, 255, 80, 0.5), transparent)",
                backgroundSize: "200% 200%",
                margin: "-2px",
                animation: "steam 20s linear infinite",
              }}
            ></div>

            <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-bio-lime bg-neutral-900 border border-bio-lime/30 rounded-full px-3 py-1 shadow-lg">
                <span className="h-1.5 w-1.5 rounded-full bg-bio-lime animate-pulse"></span>
                Most popular
              </span>
            </div>

            <div className="relative z-10">
              <h3 className="text-xl text-white tracking-tight font-semibold">
                Professional
              </h3>
              <p className="text-sm text-neutral-400 mt-1">
                For growing practices
              </p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl text-white tracking-tighter font-semibold">
                  $99
                </span>
                <span className="text-sm text-neutral-500">/month</span>
              </div>
              <ul className="mt-8 space-y-4 text-sm text-neutral-300">
                <li className="flex items-center gap-3">
                  <Check className="text-bio-lime" size={18} />
                  <span>Unlimited patients</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="text-bio-lime" size={18} />
                  <span>Custom Integrations</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="text-bio-lime" size={18} />
                  <span>Advanced analytics</span>
                </li>
              </ul>
              <a
                href="#"
                className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-bio-lime hover:bg-bio-400 text-neutral-900 h-12 text-sm font-semibold transition-colors shadow-lg shadow-bio-lime/20"
              >
                Start Pro trial
              </a>
            </div>
          </motion.div>

          {/* Team Plan */}
          <motion.div
            variants={fadeInUp}
            className="rounded-2xl border border-neutral-800 bg-neutral-800/40 p-8 hover:bg-neutral-800/60 transition-colors"
          >
            <h3 className="text-xl text-white tracking-tight font-semibold">
              Enterprise
            </h3>
            <p className="text-sm text-neutral-500 mt-1">For large hospitals</p>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-4xl text-white tracking-tighter font-semibold">
                Custom
              </span>
            </div>
            <ul className="mt-8 space-y-4 text-sm text-neutral-400">
              <li className="flex items-center gap-3">
                <Check className="text-bio-lime" size={18} />
                <span>Everything in Pro</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="text-bio-lime" size={18} />
                <span>Dedicated support</span>
              </li>
              <li className="flex items-center gap-3">
                <Check className="text-bio-lime" size={18} />
                <span>On-premise deployment</span>
              </li>
            </ul>
            <a
              href="#"
              className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-white/10 hover:bg-white/15 text-white h-12 border border-white/10 text-sm font-medium transition-colors"
            >
              Contact sales
            </a>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
