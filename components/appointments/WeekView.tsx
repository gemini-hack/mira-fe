"use client";

import React, { useCallback, useRef } from "react";
import {
  format,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  addHours,
  startOfDay,
  endOfDay,
  isToday,
} from "date-fns";
import { Appointment } from "@/app/lib/api/appointments";
import { CheckCircleIcon } from "@phosphor-icons/react";

interface WeekViewProps {
  currentDate: Date;
  appointments: Appointment[];
  onSlotClick: (date: Date) => void;
  onAppointmentClick: (appointmentId: string) => void;
  view?: "week" | "day";
}

export default function WeekView({
  currentDate,
  appointments,
  onSlotClick,
  onAppointmentClick,
  view = "week",
}: WeekViewProps) {
  const isDayView = view === "day";
  const startDate = isDayView
    ? startOfDay(currentDate)
    : startOfWeek(currentDate, { weekStartsOn: 1 }); // Start on Monday
  const endDate = isDayView
    ? endOfDay(currentDate)
    : endOfWeek(currentDate, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const hours = Array.from({ length: 24 }, (_, i) => i); // 24 hours

  const getAppointmentsForDay = (day: Date) => {
    return appointments.filter((app) =>
      isSameDay(new Date(app.scheduled_time || app.appointment_date || ""), day)
    );
  };

  // Helper to get color classes based on appointment type or status
  const getAppStyles = (
    app: Appointment
  ): {
    bg: string;
    text: string;
    border: string;
    badgeBg: string;
    badgeText: string;
    dot: string;
  } => {
    const type = (app.appointment_type || "").toLowerCase();

    // Pastel Purple (Math/Reference style)
    if (type.includes("consultation") || type.includes("checkup")) {
      return {
        bg: "bg-[#F5F3FF]",
        text: "text-[#7C3AED]",
        border: "border-[#EDE9FE]",
        badgeBg: "bg-white/60",
        badgeText: "text-[#7C3AED]",
        dot: "bg-[#7C3AED]",
      };
    }
    // Pastel Blue (Art/Reference style)
    if (type.includes("therapy") || type.includes("counseling")) {
      return {
        bg: "bg-[#F0FDFA]",
        text: "text-[#0F766E]",
        border: "border-[#CCFBF1]",
        badgeBg: "bg-white/60",
        badgeText: "text-[#0F766E]",
        dot: "bg-[#0F766E]",
      };
    }
    // Pastel Orange/Peach (Sport/Reference style)
    if (type.includes("emergency") || type.includes("urgent")) {
      return {
        bg: "bg-[#FFF7ED]",
        text: "text-[#C2410C]",
        border: "border-[#FFEDD5]",
        badgeBg: "bg-white/60",
        badgeText: "text-[#C2410C]",
        dot: "bg-[#C2410C]",
      };
    }
    // Pastel Green (Confirmed/Success style)
    if (type.includes("vaccination") || type.includes("follow-up")) {
      return {
        bg: "bg-[#F0FDF4]",
        text: "text-[#15803D]",
        border: "border-[#DCFCE7]",
        badgeBg: "bg-white/60",
        badgeText: "text-[#15803D]",
        dot: "bg-[#15803D]",
      };
    }

    // Default Gray/Blue
    return {
      bg: "bg-[#EEF2FF]",
      text: "text-[#4338CA]",
      border: "border-[#E0E7FF]",
      badgeBg: "bg-white/60",
      badgeText: "text-[#4338CA]",
      dot: "bg-[#4338CA]",
    };
  };

  const currentTime = new Date();
  const currentHour = currentTime.getHours();
  const currentMinutes = currentTime.getMinutes();
  const showTimeIndicator = true;
  const timeIndicatorTop = currentHour * 80 + (currentMinutes / 60) * 80;

  const scrollRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (node) {
        scrollContainerRef.current = node;
        const hourHeight = 80;
        const offset = 2 * hourHeight;
        const target = Math.max(0, timeIndicatorTop - offset);

        // Immediate set
        node.scrollTop = target;

        // Safety check: ensure it stuck, if not (e.g. layout wasn't ready), set it again
        requestAnimationFrame(() => {
          if (Math.abs(node.scrollTop - target) > 5) {
            node.scrollTop = target;
          }
        });
      }
    },
    [timeIndicatorTop]
  );

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden flex flex-col h-[700px] md:h-[800px] transition-all">
      {/* Main Outer Scroll Container for horizontal scroll on mobile */}
      <div className="flex-1 flex flex-col overflow-x-auto no-scrollbar">
        <div className="min-w-[800px] md:min-w-full flex-1 flex flex-col">
          {/* Grid Header */}
          <div className="grid grid-cols-[80px_1fr] border-b border-gray-100 shrink-0 sticky top-0 z-30 bg-white">
            <div className="border-r border-gray-100 flex items-center justify-center bg-white">
              {/* Empty top-left cell */}
            </div>
            <div
              className={`grid ${isDayView ? "grid-cols-1" : "grid-cols-7"} bg-white`}
            >
              {days.map((day) => {
                const isCurrentDay = isToday(day);
                return (
                  <div
                    key={day.toISOString()}
                    className="py-4 text-center border-r border-gray-50 last:border-r-0 flex flex-col items-center justify-center bg-white"
                  >
                    <div
                      className={`text-[11px] md:text-xs font-semibold capitalize px-4 py-1.5 rounded-full transition-all flex items-center justify-center gap-1 min-w-[80px]
                                            ${
                                              isCurrentDay
                                                ? "bg-black text-white shadow-md"
                                                : "text-gray-400 hover:bg-gray-50"
                                            }`}
                    >
                      {format(day, "d - EEE")}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Grid Body */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto relative no-scrollbar"
          >
            <div className="grid grid-cols-[80px_1fr] relative min-h-full">
              {/* Time Labels */}
              <div className="border-r border-gray-100">
                {hours.map((hour) => (
                  <div
                    key={hour}
                    className="h-20 border-b border-gray-50 flex items-start justify-center pt-2 text-xs font-semibold text-gray-400"
                  >
                    {format(addHours(startOfDay(new Date()), hour), "HH:00")}
                  </div>
                ))}
              </div>

              {/* Week Slots */}
              <div
                className={`grid ${isDayView ? "grid-cols-1" : "grid-cols-7"} relative`}
              >
                {days.map((day) => (
                  <div
                    key={day.toISOString()}
                    className="relative border-r border-gray-50 last:border-r-0"
                  >
                    {hours.map((hour) => (
                      <div
                        key={hour}
                        onClick={() =>
                          onSlotClick(addHours(startOfDay(day), hour))
                        }
                        className="h-20 border-b border-gray-50 cursor-pointer hover:bg-gray-50/30 transition-colors"
                      />
                    ))}

                    {/* Appointments overlay */}
                    {getAppointmentsForDay(day).map((app) => {
                      const date = new Date(app.scheduled_time || "");
                      const startH = date.getHours();
                      const startM = date.getMinutes();
                      // Calculate height based on duration if available, else default to 1 hour (80px)
                      // Assuming API might not have duration yet, defaulting to 80px for now or passing it if available.
                      // The provided Appointment type in api/appointments.ts doesn't explicitly have duration, but let's assume default 1h.

                      const top = startH * 80 + (startM / 60) * 80;
                      const styles = getAppStyles(app);

                      return (
                        <div
                          key={app.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            onAppointmentClick(app.id);
                          }}
                          style={{ top: `${top}px`, height: "80px" }}
                          className={`absolute left-1 right-1 p-2 rounded-xl border cursor-pointer z-10 hover:brightness-95 transition-all flex flex-col justify-between shadow-sm ${styles.bg} ${styles.border}`}
                        >
                          <div>
                            <div className="flex justify-between items-start mb-0.5">
                              <h4
                                className={`font-semibold text-[11px] leading-tight truncate pr-1 ${styles.text}`}
                              >
                                {app.appointment_type || "No Title"}
                              </h4>
                              <span
                                className={`text-[14px] leading-none ${styles.text} opacity-50`}
                              >
                                ...
                              </span>
                            </div>
                            <div
                              className={`text-[9px] font-semibold ${styles.text} opacity-70`}
                            >
                              {format(date, "h:mma")} -{" "}
                              {format(addHours(date, 1), "h:mma")}
                            </div>
                          </div>

                          {/* Status Badge */}
                          <div className="flex justify-between items-end">
                            <div
                              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md ${styles.badgeBg}`}
                            >
                              {app.status === "completed" ? (
                                <CheckCircleIcon
                                  size={10}
                                  weight="fill"
                                  className={styles.badgeText}
                                />
                              ) : (
                                <div
                                  className={`w-1.5 h-1.5 rounded-full ${styles.dot}`}
                                />
                              )}
                              <span
                                className={`text-[9px] font-semibold capitalize ${styles.badgeText}`}
                              >
                                {app.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Current Time Indicator */}
              {showTimeIndicator && (
                <div
                  className="absolute left-0 right-0 pointer-events-none z-20 flex items-center"
                  style={{ top: `${timeIndicatorTop}px` }}
                >
                  <div className="w-20 flex justify-center">
                    <span className="bg-black text-white text-[10px] font-black px-2 py-0.5 rounded-full border border-black">
                      {format(currentTime, "H:mm")}
                    </span>
                  </div>
                  <div className="flex-1 h-0.5 bg-black" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
