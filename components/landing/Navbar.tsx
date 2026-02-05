"use client";
import React from "react";
import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="fixed top-0 w-full z-50 border-b border-neutral-200/60 bg-white/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link
            href="#"
            className="text-xl font-semibold tracking-tighter flex items-center gap-1"
          >
            Mira
            <span className="text-neutral-400" />
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-500">
            <Link
              href="#features"
              className="hover:text-neutral-900 transition-colors"
            >
              Features
            </Link>
            <Link
              href="#use-cases"
              className="hover:text-neutral-900 transition-colors"
            >
              Use Cases
            </Link>
            <Link
              href="#pricing"
              className="hover:text-neutral-900 transition-colors"
            >
              Pricing
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm font-medium text-neutral-600 hover:text-neutral-900 hidden sm:block"
          >
            Login
          </Link>
          <Link
            href="/signup"
            className="text-sm font-semibold bg-neutral-900 text-white px-4 py-2 rounded-lg hover:bg-neutral-800 transition-colors shadow-sm"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </nav>
  );
}
