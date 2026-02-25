"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SquaresFourIcon,
  UsersIcon,
  DatabaseIcon,
  RobotIcon,
  GearIcon,
  SidebarIcon,
  CommandIcon,
  SignOutIcon,
  WaveformIcon,
  CalendarIcon,
  Icon,
} from "@phosphor-icons/react";
import { useLogout } from "@/app/hooks/use-auth";
import { useAuthStore } from "@/app/stores/auth-store";
import { useVoiceAgentStore } from "@/app/stores/voice-store";

interface SidebarItem {
  label: string;
  href: string;
  icon: Icon;
}

interface SidebarSection {
  title: string;
  items: SidebarItem[];
}

const SECTIONS: SidebarSection[] = [
  {
    title: "Main menu",
    items: [
      { label: "Overview", href: "/admin", icon: SquaresFourIcon },
      {
        label: "Appointments",
        href: "/admin/appointments",
        icon: CalendarIcon,
      },
      { label: "Teams & Workers", href: "/admin/create-team", icon: UsersIcon },
      { label: "Manage Patients", href: "/admin/patients", icon: DatabaseIcon },
      { label: "AI Agents", href: "/admin/agents", icon: RobotIcon },
      { label: "Integrate EHR Data", href: "/admin/ehr", icon: DatabaseIcon },
    ],
  },
  {
    title: "System",
    items: [{ label: "Settings", href: "/admin/settings", icon: GearIcon }],
  },
];

interface SideBarProps {
  isOpen: boolean;
  onClose: () => void;
  isMinimized?: boolean;
  onToggleMinimize?: () => void;
}

export default function SideBar({
  isOpen,
  onClose,
  isMinimized = false,
  onToggleMinimize,
}: SideBarProps) {
  const pathname = usePathname();
  const logoutMutation = useLogout();
  const user = useAuthStore((state) => state.user);
  const { openVoiceAgent } = useVoiceAgentStore();

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-60 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full bg-[#F8F9FA] border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out
          ${isOpen ? "translate-x-0 z-70" : "-translate-x-full z-70"} 
          ${isMinimized ? "w-20" : "w-[260px]"}
          lg:translate-x-0 lg:z-50
        `}
      >
        {/* Header */}
        <div
          className={`h-[80px] flex items-center transition-all duration-300 ${isMinimized ? "justify-center" : "justify-between px-6"}`}
        >
          <div className="relative flex items-center">
            {/* Toggle Button - Minimized State */}
            {isMinimized && (
              <button
                onClick={onToggleMinimize}
                className="text-gray-400 hover:text-gray-600 transition-colors p-2"
                title="Expand sidebar"
              >
                <SidebarIcon
                  size={20}
                  weight="duotone"
                  className="rotate-180"
                />
              </button>
            )}

            {/* Logo Text */}
            {!isMinimized && (
              <span className="text-xl font-semibold tracking-tighter text-black">
                mira<span className="text-gray-400">.ai</span>
              </span>
            )}
          </div>

          {/* Toggle Button - Expanded State */}
          {!isMinimized && (
            <button
              onClick={onToggleMinimize}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              title="Collapse sidebar"
            >
              <SidebarIcon size={20} weight="duotone" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-4 no-scrollbar">
          {SECTIONS.map((section, idx) => (
            <div key={section.title} className={idx > 0 ? "mt-8" : ""}>
              {!isMinimized && (
                <h3 className="px-4 mb-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider truncate">
                  {section.title}
                </h3>
              )}
              <nav className="space-y-1">
                {section.items.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      title={isMinimized ? item.label : ""}
                      className={`
                        group flex items-center rounded-2xl transition-all duration-200
                        ${isMinimized ? "justify-center p-3" : "justify-between px-4 py-2.5"}
                        ${active
                          ? isMinimized
                            ? "text-black"
                            : "bg-white text-black border border-gray-200"
                          : "text-gray-500 hover:bg-white/50 hover:text-black border border-transparent"
                        }
                      `}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon
                          size={18}
                          weight={isMinimized && active ? "bold" : "duotone"}
                          className={
                            active
                              ? "text-black"
                              : "text-gray-400 group-hover:text-black"
                          }
                        />
                        {!isMinimized && (
                          <span className="text-[13px] font-medium truncate">
                            {item.label}
                          </span>
                        )}
                      </div>
                      {active && !isMinimized && (
                        <div className="flex gap-1 shrink-0">
                          <span className="text-[10px] bg-gray-100 px-1.5 py-0.5 rounded-md font-medium flex items-center justify-center">
                            <CommandIcon size={18} weight="duotone" />
                          </span>
                          <span className="text-[10px] bg-gray-100 px-1.5 py-0.5 rounded-md font-medium">
                            M
                          </span>
                        </div>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}

          {/* Voice Agent Trigger */}
          <div className="mt-8">
            {!isMinimized && (
              <h3 className="px-4 mb-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider truncate">
                AI Assistant
              </h3>
            )}
            <nav className="space-y-1">
              <button
                onClick={() => {
                  openVoiceAgent();
                  onClose();
                }}
                title={isMinimized ? "Voice" : ""}
                className={`
                  group flex items-center rounded-2xl transition-all duration-200 w-full
                  ${isMinimized ? "justify-center p-3" : "justify-between px-4 py-2.5"}
                  text-gray-500 hover:bg-white/50 hover:text-black border border-transparent
                `}
              >
                <div className="flex items-center gap-3">
                  <WaveformIcon
                    size={18}
                    weight="duotone"
                    className="text-gray-400 group-hover:text-black"
                  />
                  {!isMinimized && (
                    <span className="text-[13px] font-medium truncate">
                      Voice
                    </span>
                  )}
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Footer / Account */}
        <div className="p-4 mt-auto">
          <div
            className={`
            bg-white/50 rounded-2xl border border-gray-200 flex items-center transition-all duration-300 group
            ${isMinimized ? "p-2 justify-center flex-col gap-2" : "p-3 gap-3 flex-row"}
          `}
          >
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center border-2 border-indigo-100 shrink-0 text-indigo-700 font-bold text-[14px]">
              {user?.first_name?.charAt(0)}
              {user?.last_name?.charAt(0)}
            </div>
            {!isMinimized && (
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-black truncate leading-tight">
                  {user?.first_name} {user?.last_name}
                </p>
                <p className="text-[11px] text-gray-500 font-medium truncate">
                  {user?.role === "org_owner" ? "Owner" : "Administrator"}
                </p>
              </div>
            )}
            <button
              onClick={() => logoutMutation.mutate()}
              className="p-1 text-gray-400 hover:text-red-600 transition-colors"
              title="Logout"
            >
              <SignOutIcon size={16} weight="duotone" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
