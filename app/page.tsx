"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
  ArrowRight,
  Clock,
  Users,
  TrendingDown,
  Sparkles,
  ListChecks,
  Radar,
  BarChart3,
  CheckCircle2,
} from "lucide-react";

export default function LandingPage() {
  const [scrollY, setScrollY] = useState(0);
  const [isVisible, setIsVisible] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const fadeInOnScroll = useCallback(
    (id: string) => {
      const element = document.getElementById(id);
      if (element && !isVisible[id]) {
        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.85) {
          setIsVisible((prev) => ({ ...prev, [id]: true }));
        }
      }
    },
    [isVisible]
  );

  useEffect(() => {
    const handleScroll = () => {
      ["why", "stats", "features", "how-it-works", "cta"].forEach(
        fadeInOnScroll
      );
    };
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [fadeInOnScroll]);

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-md border-b border-gray-100 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-linear-to-br from-[hsl(217,91%,60%)] to-[hsl(217,91%,54%)] rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-[hsl(0,0%,10%)]">
              MiraAI
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <a
              href="#features"
              className="text-[hsl(215,16%,47%)] hover:text-[hsl(217,91%,60%)]"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-[hsl(215,16%,47%)] hover:text-[hsl(217,91%,60%)]"
            >
              How It Works
            </a>
            <a
              href="/login"
              className="text-[hsl(215,16%,47%)] hover:text-[hsl(217,91%,60%)]"
            >
              Sign In
            </a>
            <a
              href="/signup"
              className="px-6 py-2.5 bg-[hsl(217,91%,60%)] text-white rounded-[20px] hover:bg-[hsl(217,91%,54%)] transition-all hover:scale-105"
            >
              Get Started
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-36 pb-28 px-6 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div
            className="absolute -top-10 right-0 w-125 h-125 bg-[hsl(214,100%,97%)] rounded-full blur-3xl opacity-60"
            style={{ transform: `translateY(${scrollY * 0.2}px)` }}
          />
          <div
            className="absolute bottom-0 left-0 w-112.5 h-112.5 bg-[hsl(214,100%,97%)] rounded-full blur-3xl opacity-60"
            style={{ transform: `translateY(${-scrollY * 0.15}px)` }}
          />
        </div>

        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-[hsl(214,100%,97%)] rounded-full mb-6">
            <span className="w-2 h-2 bg-[hsl(217,91%,60%)] rounded-full animate-pulse" />
            <span className="text-sm font-medium text-[hsl(217,91%,54%)]">
              AI-Powered Care Coordination
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-[hsl(0,0%,10%)] mb-6">
            Act Early.{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-[hsl(217,91%,60%)] to-[hsl(217,91%,54%)]">
              Care Smarter.
            </span>
          </h1>

          <p className="text-xl text-[hsl(215,16%,47%)] mb-10 max-w-3xl mx-auto">
            MiraAI helps care teams stay ahead of patient disengagement by
            automatically identifying who needs attention, why they need it, and
            what action matters most — before issues escalate.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/signup"
              className="group px-8 py-4 bg-[hsl(217,91%,60%)] text-white rounded-[20px] font-medium hover:bg-[hsl(217,91%,54%)] hover:scale-105 transition-all flex items-center gap-2 justify-center"
            >
              Start Free Trial
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
            <a
              href="#how-it-works"
              className="px-8 py-4 border-2 border-[hsl(217,91%,60%)] text-[hsl(217,91%,60%)] rounded-[20px] font-medium hover:bg-[hsl(214,100%,97%)]"
            >
              See How It Works
            </a>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section
        id="stats"
        className={`py-20 bg-[hsl(214,100%,97%)] transition-all duration-1000 ${
          isVisible.stats ? "opacity-100" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Clock, value: "85%", label: "Less time scanning patients" },
            {
              icon: TrendingDown,
              value: "60%",
              label: "Fewer missed follow-ups",
            },
            { icon: Users, value: "10×", label: "Patients per coordinator" },
          ].map((stat, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-8 text-center shadow-lg hover:shadow-xl hover:-translate-y-2 transition-all"
            >
              <stat.icon className="w-12 h-12 mx-auto mb-4 text-[hsl(217,91%,60%)]" />
              <div className="text-4xl font-bold mb-2">{stat.value}</div>
              <p className="text-[hsl(215,16%,47%)]">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className={`py-20 px-6 transition-all duration-1000 ${
          isVisible.features ? "opacity-100" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-8">
          {[
            {
              icon: ListChecks,
              title: "Daily Care Queue",
              desc: "A short, prioritized list of patients who truly need attention today.",
            },
            {
              icon: Radar,
              title: "Early Risk Detection",
              desc: "Continuous AI monitoring to surface disengagement early.",
            },
            {
              icon: BarChart3,
              title: "Context-Rich Summaries",
              desc: "Clear explanations behind every alert — no digging.",
            },
            {
              icon: CheckCircle2,
              title: "Action Tracking",
              desc: "Clear ownership, progress visibility, and closure.",
            },
          ].map((f, i) => (
            <div
              key={i}
              className="p-8 border-2 border-gray-100 rounded-2xl hover:border-[hsl(217,91%,60%)] hover:shadow-xl transition-all"
            >
              <f.icon className="w-10 h-10 text-[hsl(217,91%,60%)] mb-4" />
              <h3 className="text-2xl font-bold mb-3">{f.title}</h3>
              <p className="text-[hsl(215,16%,47%)]">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
