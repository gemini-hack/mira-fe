"use client";
import React from "react";
import { motion, Variants } from "motion/react";
import Link from "next/link";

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
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-bio-blue/20 blur-[120px] rounded-full z-0 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <motion.h1
            variants={fadeInUp}
            className="text-5xl md:text-7xl lg:text-8xl font-semibold tracking-tighter leading-[0.95] mb-8 text-neutral-900 max-w-5xl mx-auto"
          >
            Act Early.{" "}
            <span className="relative inline-block">
              Care Smarter
              <svg
                className="absolute w-full h-3 bottom-0 left-0 text-bio-blue -z-10"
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
                />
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
            className="flex flex-col sm:flex-row items-center justify-center gap-5 mt-4"
          >
            <Link
              href="/signup"
              className="group relative w-full sm:w-auto px-8 py-4 bg-neutral-900 text-white font-medium rounded-2xl hover:bg-neutral-800 transition-all overflow-hidden flex items-center justify-center gap-2 shadow-[0_0_40px_-10px_rgba(0,0,0,0.3)] hover:shadow-[0_0_60px_-15px_rgba(0,0,0,0.5)]"
            >
              <div className="absolute inset-0 bg-neutral-800 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <span className="relative z-10">Start Free Pilot</span>
            </Link>
            <Link
              href="#how-it-works"
              className="group w-full sm:w-auto px-8 py-4 bg-white/80 backdrop-blur-md text-neutral-900 font-medium rounded-2xl border border-neutral-200/60 hover:border-neutral-300 hover:bg-white transition-all shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] flex items-center justify-center gap-2"
            >
              View Demo
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </header>
  );
}
