"use client";
import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  PulseIcon as ActivityIcon,
  CheckCircleIcon,
  WarningCircleIcon,
  BellRingingIcon,
  MicrophoneIcon,
  XIcon,
} from "@phosphor-icons/react";

const fadeIn = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};
export default function Features() {
  const [mounted, setMounted] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(1);
  const totalCards = 4;

  useEffect(() => {
    setTimeout(() => setMounted(true), 0);

    const handleResize = () => {
      setCardsPerView(window.innerWidth >= 768 ? 2 : 1);
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    const timer = setInterval(() => {
      setActiveIdx((prev) => {
        const maxIdx = totalCards - (window.innerWidth >= 768 ? 2 : 1);
        return prev >= maxIdx ? 0 : prev + 1;
      });
    }, 5000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <section
      id="features"
      className="py-32 relative bg-neutral-50 overflow-hidden"
    >
      {/* Background decorations */}
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-white to-transparent" />
      <div className="absolute top-1/4 left-0 w-[500px] h-[500px] bg-bio-blue/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeIn}
          className="mb-20 text-center max-w-3xl mx-auto"
        >
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tighter mb-6 text-neutral-900 leading-[1.1]">
            Everything you need to <br />
            <span className="text-neutral-900">elevate patient care.</span>
          </h2>
          <p className="text-neutral-500 text-lg md:text-xl">
            One intelligent platform to manage care coordination, risk, and
            communication. Mira AI turns data into actionable care.
          </p>
        </motion.div>

        <div className="w-full max-w-[840px] mx-auto relative group">
          <div className="overflow-hidden pb-8 pt-4 -mx-4 px-4">
            <motion.div
              className="flex items-stretch"
              animate={{ x: `calc(-${activeIdx} * (100% / ${cardsPerView}))` }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {/* Feature 1: AI Risk Analysis */}
              <div className="w-full md:w-1/2 shrink-0 px-3 flex flex-col">
                <div className="h-[440px] rounded-[2rem] bg-gradient-to-br from-indigo-50/50 to-white border border-indigo-100 p-8 relative overflow-hidden group transition-all duration-500 flex flex-col shadow-xl shadow-indigo-500/5">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-[40px] group-hover:bg-indigo-500/10 transition-colors duration-700" />
                  <h3 className="text-2xl font-semibold text-neutral-900 mb-3 tracking-tight relative z-10">
                    AI Risk Analysis
                  </h3>
                  <p className="text-neutral-500 leading-relaxed mb-8 relative z-10">
                    Continuously monitor patient data to identify risks before
                    they escalate to provide early warning signals.
                  </p>

                  {/* Animation Container */}
                  <div className="mt-auto relative h-32 w-full bg-white rounded-t-2xl border-x border-t border-neutral-200 shadow-[0_-5px_20px_-10px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col gap-2 p-3 z-10 group-hover:border-indigo-200 transition-colors duration-500">
                    {mounted && (
                      <>
                        <motion.div
                          animate={{ y: [0, -2, 0] }}
                          transition={{
                            duration: 4,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className="bg-white p-2.5 rounded-xl border border-neutral-100 shadow-sm flex items-center gap-3 relative z-20"
                        >
                          <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-500 flex-shrink-0">
                            <WarningCircleIcon size={16} weight="fill" />
                          </div>
                          <div className="flex-1">
                            <div className="h-2 w-16 bg-neutral-200 rounded mb-1.5" />
                            <div className="h-1.5 w-12 bg-neutral-100 rounded" />
                          </div>
                          <div className="text-red-500 font-semibold text-[10px]">
                            98%
                          </div>
                        </motion.div>
                        <motion.div
                          animate={{ y: [0, 2, 0] }}
                          transition={{
                            duration: 5,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: 1,
                          }}
                          className="bg-white p-2.5 rounded-xl border border-neutral-100 shadow-sm flex items-center gap-3 opacity-70 relative z-10"
                        >
                          <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center text-orange-500 flex-shrink-0">
                            <ActivityIcon size={16} weight="fill" />
                          </div>
                          <div className="flex-1">
                            <div className="h-2 w-20 bg-neutral-200 rounded mb-1.5" />
                            <div className="h-1.5 w-16 bg-neutral-100 rounded" />
                          </div>
                          <div className="text-orange-500 font-semibold text-[10px]">
                            74%
                          </div>
                        </motion.div>
                      </>
                    )}
                    <div className="absolute bottom-0 inset-x-0 h-10 bg-gradient-to-t from-white to-transparent z-30" />
                  </div>
                </div>
              </div>

              {/* Feature 2: Smart Tasks */}
              <div className="w-full md:w-1/2 shrink-0 px-3 flex flex-col">
                <div className="h-[440px] rounded-[2rem] bg-white border border-gray-200 p-8 relative overflow-hidden group transition-all duration-500 flex flex-col shadow-xl shadow-neutral-500/5">
                  <h3 className="text-2xl font-semibold text-neutral-900 mb-3 tracking-tight relative z-10">
                    Smart Tasks
                  </h3>
                  <p className="text-neutral-500 leading-relaxed mb-8 relative z-10">
                    Automated task prioritization ensuring nothing slips through
                    the cracks.
                  </p>

                  {/* Animation Container */}
                  <div className="mt-auto relative h-32 w-full bg-neutral-50 rounded-t-2xl border-x border-t border-neutral-100 overflow-hidden group-hover:bg-emerald-50/50 transition-colors z-10">
                    <div className="absolute inset-x-4 top-4 space-y-3">
                      <div className="flex items-center gap-3 bg-white p-2.5 rounded-xl shadow-sm border border-neutral-100 transform origin-left group-hover:scale-105 transition-transform duration-500">
                        <div className="w-5 h-5 rounded-full border-2 border-emerald-500 flex items-center justify-center bg-emerald-500 text-white flex-shrink-0">
                          <CheckCircleIcon size={12} weight="bold" />
                        </div>
                        <div className="h-2 w-1/2 bg-neutral-200 rounded" />
                      </div>
                      <div className="flex items-center gap-3 bg-white p-2.5 rounded-xl shadow-sm border border-neutral-100 transform origin-left group-hover:scale-105 transition-transform duration-500 delay-75">
                        <div className="w-5 h-5 rounded-full border-2 border-neutral-200 flex-shrink-0" />
                        <div className="h-2 w-2/3 bg-neutral-200 rounded" />
                      </div>
                      <div className="flex items-center gap-3 bg-white p-2.5 rounded-xl shadow-sm border border-neutral-100 transform origin-left group-hover:scale-105 transition-transform duration-500 delay-150">
                        <div className="w-5 h-5 rounded-full border-2 border-neutral-200 flex-shrink-0" />
                        <div className="h-2 w-1/3 bg-neutral-200 rounded" />
                      </div>
                    </div>
                    <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-neutral-50 group-hover:from-emerald-50/50 to-transparent transition-colors z-10" />
                  </div>
                </div>
              </div>

              {/* Feature 3: Engagement Nudge */}
              <div className="w-full md:w-1/2 shrink-0 px-3 flex flex-col">
                <div className="h-[440px] rounded-[2rem] bg-gradient-to-br from-indigo-50/50 to-white border border-indigo-100 p-8 relative overflow-hidden group transition-all duration-500 flex flex-col shadow-xl shadow-indigo-500/5">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-[40px] group-hover:bg-indigo-500/10 transition-colors duration-700" />
                  <h3 className="text-2xl font-semibold text-neutral-900 mb-3 tracking-tight relative z-10">
                    Engagement Nudges
                  </h3>
                  <p className="text-neutral-500 leading-relaxed mb-8 relative z-10">
                    Automated, personalized outreach to patients who are missing
                    appointments or off-track.
                  </p>

                  {/* Animation Container - Gmail Inbox Simulation */}
                  <div className="mt-auto relative h-32 w-full bg-white rounded-t-2xl border-x border-t border-neutral-200 shadow-[0_-5px_20px_-10px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col pt-3 z-10 group-hover:border-indigo-200 transition-colors duration-500">
                    {/* Gmail Header */}
                    <div className="px-4 pb-3 border-b border-neutral-100 flex items-center gap-3">
                      <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
                      <div className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      <div className="h-2.5 w-2.5 rounded-full bg-green-400" />
                      <div className="h-3 w-16 bg-neutral-100 rounded-md ml-2" />
                    </div>

                    {/* Inbox Items */}
                    <div className="flex-1 overflow-hidden relative">
                      <motion.div
                        animate={{ y: [0, 40, 40, 0] }}
                        transition={{
                          duration: 6,
                          ease: "easeInOut",
                          times: [0, 0.1, 0.9, 1],
                          repeat: Infinity,
                        }}
                        className="absolute inset-x-0 top-0 h-10 border-b border-neutral-100 px-4 flex items-center gap-3 bg-white"
                      >
                        <div className="w-5 h-5 rounded bg-neutral-100 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="h-1.5 w-1/3 bg-neutral-200 rounded mb-1" />
                          <div className="h-1.5 w-3/4 bg-neutral-100 rounded" />
                        </div>
                      </motion.div>

                      {/* The Nudge Email sliding in */}
                      <motion.div
                        initial={{ y: -40, opacity: 0 }}
                        animate={{ y: [-40, 0, 0, -40], opacity: [0, 1, 1, 0] }}
                        transition={{
                          duration: 6,
                          ease: "easeInOut",
                          times: [0, 0.1, 0.9, 1],
                          repeat: Infinity,
                        }}
                        className="absolute inset-x-0 top-0 h-10 border-b border-indigo-100 px-4 flex items-center gap-3 bg-indigo-50/50 z-10"
                      >
                        <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center text-white flex-shrink-0">
                          <BellRingingIcon size={10} weight="fill" />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-center mb-1">
                            <div className="h-2 w-1/2 bg-indigo-900/80 rounded" />
                            <div className="h-1.5 w-6 bg-indigo-300 rounded" />
                          </div>
                          <div className="h-1.5 w-5/6 bg-indigo-400/60 rounded" />
                        </div>
                      </motion.div>

                      <motion.div
                        animate={{ y: [40, 80, 80, 40] }}
                        transition={{
                          duration: 6,
                          ease: "easeInOut",
                          times: [0, 0.1, 0.9, 1],
                          repeat: Infinity,
                        }}
                        className="absolute inset-x-0 top-0 h-10 border-b border-neutral-100 px-4 flex items-center gap-3 bg-white"
                      >
                        <div className="w-5 h-5 rounded bg-neutral-100 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="h-1.5 w-1/4 bg-neutral-200 rounded mb-1" />
                          <div className="h-1.5 w-1/2 bg-neutral-100 rounded" />
                        </div>
                      </motion.div>
                    </div>

                    <div className="absolute bottom-0 inset-x-0 h-8 bg-gradient-to-t from-white to-transparent z-20" />
                  </div>
                </div>
              </div>

              {/* Feature 4: AI Voice Agent */}
              <div className="w-full md:w-1/2 shrink-0 px-3 flex flex-col">
                <div className="h-[440px] rounded-[2rem] bg-gradient-to-br from-indigo-50/50 to-white border border-indigo-100 p-8 relative overflow-hidden group transition-all duration-500 flex flex-col shadow-xl shadow-indigo-500/5">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-[40px] group-hover:bg-indigo-500/10 transition-colors duration-700" />
                  <h3 className="text-2xl font-semibold text-neutral-900 mb-3 tracking-tight relative z-10">
                    AI Voice Agent
                  </h3>
                  <p className="text-neutral-500 leading-relaxed mb-8 relative z-10">
                    Human-like conversational AI for outbound reminders and
                    inbound triage.
                  </p>

                  <div className="mt-auto relative w-full bg-white rounded-t-2xl border-x border-t border-neutral-200 shadow-[0_-5px_20px_-10px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col z-10 group-hover:border-indigo-200 transition-colors duration-500 pb-5">
                    {/* Header */}
                    <div className="flex items-center justify-between px-5 py-3 border-b border-neutral-50">
                      <div className="flex items-center gap-2.5">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span className="text-[11px] font-semibold text-neutral-600 tracking-wide">
                          MIRA AI
                        </span>
                      </div>
                      <XIcon
                        className="text-neutral-400"
                        size={14}
                        weight="bold"
                      />
                    </div>

                    {/* Visualizer & Speaking Text */}
                    <div className="flex flex-col items-center justify-center py-6">
                      {mounted && (
                        <div className="flex items-center justify-center gap-2.5 h-12 mb-5">
                          {[1, 2, 3, 4, 5, 6, 7].map((_, i) => (
                            <motion.div
                              key={i}
                              animate={{
                                height: [
                                  "40%",
                                  `${((i * 17) % 60) + 40}%`,
                                  "40%",
                                ],
                              }}
                              transition={{
                                duration: 0.8 + ((i * 11) % 10) / 10,
                                repeat: Infinity,
                                ease: "easeInOut",
                                delay: i * 0.1,
                              }}
                              className="w-2.5 bg-neutral-500/80 rounded-full"
                              style={{ height: "40%" }}
                            />
                          ))}
                        </div>
                      )}
                      <p className="text-[10px] uppercase font-semibold text-neutral-400 tracking-widest">
                        SPEAKING
                      </p>
                    </div>

                    {/* Controls */}
                    <div className="flex items-center justify-center gap-4">
                      <div className="w-[52px] h-[52px] rounded-full bg-black text-white flex items-center justify-center shadow-md">
                        <MicrophoneIcon size={22} weight="regular" />
                      </div>
                      <div className="w-[52px] h-[52px] rounded-full bg-[#FF3B30] text-white flex items-center justify-center shadow-md">
                        <XIcon size={22} weight="regular" />
                      </div>
                    </div>
                    <div className="absolute bottom-0 inset-x-0 h-4 bg-gradient-to-t from-white to-transparent z-10 pointer-events-none" />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Carousel Dots */}
          <div className="flex justify-center gap-2 mt-4">
            {Array.from({
              length: Math.max(0, totalCards - cardsPerView + 1),
            }).map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveIdx(i)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${activeIdx === i ? "w-6 bg-indigo-600" : "bg-neutral-300 hover:bg-neutral-400"}`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
