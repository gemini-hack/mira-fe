"use client";

import React from "react";
import { useRouter } from "next/navigation"; // Use the correct hook for App Router

export default function WelcomeBanner({ count }: { count: number }) {
  const router = useRouter();

  return (
    <div className="bg-[#1A237E] rounded-3xl p-10 text-white relative overflow-hidden shadow-xl shadow-blue-900/10">
      <div className="relative z-10">
        <h2 className="text-3xl font-bold mb-3">Ready to start your day?</h2>
        <p className="text-blue-100 opacity-90 mb-8 text-lg">
          You have {count} patients who could benefit from your attention today
        </p>

        <button
          // Wrap the call in an arrow function so it only runs on click
          onClick={() => router.push("/workers/queue")}
          className="bg-white text-[#1A237E] font-bold px-8 py-4 rounded-xl hover:bg-blue-50 transition-colors shadow-lg"
        >
          View Daily Care Queue
        </button>
      </div>

      {/* Subtle background decoration */}
      <div className="absolute right-0 top-0 w-1/3 h-full bg-linear-to-l from-white/5 to-transparent pointer-events-none" />
    </div>
  );
}
