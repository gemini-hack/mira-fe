"use client";

import { useQuery } from "@tanstack/react-query";
import {
  CheckCircleIcon,
  PhoneOutgoingIcon,
  ChatCircleDotsIcon,
  EnvelopeSimpleIcon,
  ClockIcon,
  WarningCircleIcon,
  CaretRightIcon,
} from "@phosphor-icons/react";
import { Skeleton } from "@/components/ui/Skeleton";
import { agentsApi, AgentAction } from "@/app/lib/api/agents";
import Link from "next/link";

// Map action types to icons and colors
const getActionDisplay = (actionType: string) => {
  const typeMap: Record<
    string,
    { icon: React.ElementType; color: string; bgColor: string; label: string }
  > = {
    call_reminder: {
      icon: PhoneOutgoingIcon,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      label: "Call Reminder",
    },
    sms_reminder: {
      icon: ChatCircleDotsIcon,
      color: "text-indigo-600",
      bgColor: "bg-indigo-50",
      label: "SMS Reminder",
    },
    email_reminder: {
      icon: EnvelopeSimpleIcon,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      label: "Email Reminder",
    },
    appointment_reminder: {
      icon: ClockIcon,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
      label: "Appointment Reminder",
    },
    engagement_nudge: {
      icon: ChatCircleDotsIcon,
      color: "text-teal-600",
      bgColor: "bg-teal-50",
      label: "Engagement Nudge",
    },
    escalation: {
      icon: WarningCircleIcon,
      color: "text-red-600",
      bgColor: "bg-red-50",
      label: "Escalation",
    },
  };

  return (
    typeMap[actionType] || {
      icon: CheckCircleIcon,
      color: "text-emerald-500",
      bgColor: "bg-emerald-50",
      label: actionType.replace(/_/g, " "),
    }
  );
};

// Format relative time
const formatRelativeTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  return `${diffDays} days ago`;
};

export default function ActivityFeed() {
  const {
    data: actions,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["agent-actions", "assigned_to_me"],
    queryFn: () => agentsApi.getActions({ limit: 5, assigned_to_me: true }),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  return (
    <div className="bg-white rounded-lg p-6">
      <h3 className="text-[16px] font-semibold text-black mb-8">
        Recent Activity
      </h3>
      <div className="space-y-6">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="w-8 h-8 rounded-full shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-12" />
                </div>
                <Skeleton className="h-3 w-full" />
              </div>
            </div>
          ))
        ) : error ? (
          <div className="text-center py-8 text-gray-400">
            <p>Unable to load activity</p>
          </div>
        ) : actions && actions.length > 0 ? (
          actions.map((action: AgentAction) => {
            const display = getActionDisplay(action.action_type);
            const Icon = display.icon;

            return (
              <div key={action.id} className="flex gap-4 group">
                <div className="mt-1">
                  <div
                    className={`w-8 h-8 rounded-full ${display.bgColor} flex items-center justify-center ${display.color} group-hover:scale-110 transition-transform`}
                  >
                    <Icon size={16} weight="duotone" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1 gap-2">
                    <p className="font-medium text-[13px] text-black truncate">
                      {action.patient_name ||
                        `Patient ${action.patient_uid || action.patient_id.slice(0, 8)}`}
                    </p>
                    <p className="text-[12px] text-gray-400 font-medium whitespace-nowrap">
                      {formatRelativeTime(action.created_at)}
                    </p>
                  </div>
                  <p className="text-[13px] text-gray-500 font-medium leading-relaxed">
                    {action.ai_reasoning || display.label}
                  </p>
                  {action.status === "executed" && (
                    <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      <CheckCircleIcon size={10} weight="fill" />
                      Completed
                    </span>
                  )}
                  {action.status === "pending" && (
                    <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                      <ClockIcon size={10} weight="fill" />
                      Pending
                    </span>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-8 text-gray-400">
            <CheckCircleIcon
              size={32}
              weight="duotone"
              className="mx-auto mb-2 text-gray-300"
            />
            <p className="font-medium">No recent activity</p>
            <p className="text-sm">Agent actions will appear here</p>
          </div>
        )}

        {/* View more link */}
        {actions && actions.length > 0 && (
          <div className="pt-4 border-t border-gray-100/50 mt-2">
            <Link
              href="/workers/activities"
              className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-black rounded-2xl text-[13px] font-medium transition-all duration-300 group"
            >
              View all activity
              <CaretRightIcon
                size={14}
                weight="bold"
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
