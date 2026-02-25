"use client";
import React from "react";
import { Icon } from "@iconify/react";
import Image from "next/image";

export default function TrustBar() {
  return (
    <section className="py-10 border-y border-slate-100 bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-6">
          Integrates seamlessly with
        </p>
        <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-70 grayscale transition-all duration-300 hover:grayscale-0">
          <div className="flex items-center gap-2">
            <Icon
              icon="simple-icons:whatsapp"
              width="32"
              className="text-[#25D366]"
            />
            <span className="font-semibold text-slate-700">WhatsApp</span>
          </div>
          <div className="flex items-center gap-2">
            <Icon
              icon="simple-icons:twilio"
              width="32"
              className="text-[#6559CC]"
            />
            <span className="font-semibold text-slate-700">Twilio</span>
          </div>
          <div className="flex items-center gap-2">
            <Icon
              icon="simple-icons:googlecalendar"
              width="32"
              className="text-[#4285F4]"
            />
            <span className="font-semibold text-slate-700">Calendar</span>
          </div>
          <div className="flex items-center gap-2">
            <Image
              src="/OpenMRS-logo-transparent-1.webp"
              alt="OpenMRS"
              width={100}
              height={28}
              className="h-[28px] w-auto object-contain"
            />
          </div>
          <div className="flex items-center gap-2">
            <Image
              src="/lamislogo.9a0be624.png"
              alt="Lamisplus"
              width={100}
              height={30}
              className="h-[30px] w-auto object-contain"
            />
            <span className="font-semibold text-slate-700">Lamisplus</span>
          </div>
        </div>
      </div>
    </section>
  );
}
