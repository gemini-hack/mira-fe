"use client";
import React from "react";
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import TrustedBy from "@/components/landing/TrustedBy";
import Features from "@/components/landing/Features";
// import Pricing from "@/components/landing/Pricing";
import Footer from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans antialiased overflow-x-hidden selection:bg-bio-blue selection:text-neutral-950">
      <Navbar />
      <Hero />
      <TrustedBy />
      <Features />
      {/* <Pricing /> */}
      <Footer />
    </div>
  );
}
