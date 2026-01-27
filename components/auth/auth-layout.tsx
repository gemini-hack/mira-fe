"use client";

import { ReactNode } from "react";
import { Icon } from "@iconify/react";
import Link from "next/link";

interface AuthLayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
  imageAlt?: string;
}

export default function AuthLayout({
  children,
  title,
  description,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50/50 p-4 font-sans selection:bg-bio-lime selection:text-neutral-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid z-0 pointer-events-none h-full w-full"></div>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[hsl(74,100%,50%)]/20 blur-[120px] rounded-full z-0 pointer-events-none"></div>
      {/* Central Large Card */}
      <div className="relative z-10 w-full max-w-6xl bg-white rounded-[32px] shadow-2xl shadow-neutral-200/50 border border-neutral-100 flex flex-col md:flex-row h-auto md:h-[min(800px,90vh)] overflow-hidden">
        {/* Left Side: Form Area */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col relative">
          {/* Logo */}
          <div className="flex items-center gap-2 text-neutral-900 font-semibold tracking-tighter text-xl mb-8 shrink-0">
            <Link
              href="/"
              className="text-xl font-semibold tracking-tighter flex items-center gap-1"
            >
              mira<span className="text-neutral-400">.ai</span>
            </Link>
          </div>

          <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full shrink-0 z-10">
            {children}
          </div>

          {/* Footer stuff */}
          <div className="mt-8 text-center md:text-left text-xs text-neutral-400 shrink-0">
            © {new Date().getFullYear()} MiraAI. All rights reserved.
          </div>
        </div>

        {/* Right Side: Illustration/Content Area */}
        <div className="hidden md:flex w-1/2 bg-[#EBF3FF] m-4 rounded-[24px] relative overflow-hidden items-center justify-center p-12">
          {/* Gradient Background Decoration */}
          <div className="absolute inset-0 bg-[hsl(74,100%,50%)]/20 blur-[120px]"></div>

          <div className="relative z-10 text-center max-w-md">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-neutral-900 mb-6 leading-[1.1]">
              Smarter decisions for{" "}
              <span className="text-blue-600">better care</span> outcome.
            </h2>

            <p className="text-neutral-500 leading-relaxed text-sm mb-12">
              Our AI-powered platform helps you identify risks early, manage
              tasks efficiently, and coordinate care across teams effortlessly.
            </p>

            {/* Visual element placeholder representing the circular UI in the image */}
            <div className="relative w-64 h-64 mx-auto">
              <div className="absolute inset-0 rounded-full border-2 border-dashed border-blue-200 animate-[spin_20s_linear_infinite]"></div>
              <div className="absolute inset-8 rounded-full border-2 border-dashed border-blue-300/50 animate-[spin_15s_linear_infinite_reverse]"></div>
              <div className="absolute inset-16 rounded-full border-2 border-dashed border-blue-400/30"></div>

              {/* Floating mini icons */}
              <div
                className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center border border-neutral-50 animate-float"
                style={{ animationDelay: "0s" }}
              >
                <Icon
                  icon="simple-icons:whatsapp"
                  width={24}
                  className="text-[#25D366]"
                />
              </div>
              <div
                className="absolute top-[75%] left-[93.3%] -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center border border-neutral-50 animate-float"
                style={{ animationDelay: "1s" }}
              >
                <Icon
                  icon="simple-icons:googlecalendar"
                  width={24}
                  className="text-[#4285F4]"
                />
              </div>
              <div
                className="absolute top-[75%] left-[6.7%] -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center border border-neutral-50 animate-float"
                style={{ animationDelay: "2s" }}
              >
                <Icon
                  icon="simple-icons:twilio"
                  width={24}
                  className="text-[#F22F46]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
