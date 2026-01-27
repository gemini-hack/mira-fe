"use client";
import React from "react";
import { motion } from "framer-motion";

export default function TrustedBy() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="py-12 border-y border-neutral-200 bg-white"
    >
      <p className="text-center text-xs font-semibold text-neutral-400 uppercase tracking-widest mb-8">
        Trusted by Healthcare Providers
      </p>
      <div className="relative flex overflow-x-hidden">
        <div className="animate-marquee whitespace-nowrap flex items-center gap-16 px-8">
          {[
            "HEALTH PLUS",
            "CARE CONNECT",
            "MED LINK",
            "VITALITY",
            "NEXUS HEALTH",
            "PRIME CARE",
          ].map((brand, i) => (
            <span
              key={i}
              className="text-xl font-semibold text-neutral-300 font-sans tracking-tight"
            >
              {brand}
            </span>
          ))}
          {[
            "HEALTH PLUS",
            "CARE CONNECT",
            "MED LINK",
            "VITALITY",
            "NEXUS HEALTH",
            "PRIME CARE",
          ].map((brand, i) => (
            <span
              key={`dup-${i}`}
              className="text-xl font-semibold text-neutral-300 font-sans tracking-tight"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
