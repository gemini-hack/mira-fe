"use client";

import React from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
} from "date-fns";
import { Appointment } from "@/app/lib/api/appointments";

interface MonthViewProps {
  currentDate: Date;
  appointments: Appointment[];
  onDateClick: (date: Date) => void;
  onAppointmentClick: (appointmentId: string) => void;
}

export default function MonthView({
  currentDate,
  appointments,
  onDateClick,
  onAppointmentClick,
}: MonthViewProps) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const getAppointmentsForDay = (day: Date) => {
    return appointments.filter((app) =>
      isSameDay(new Date(app.scheduled_time || app.appointment_date || ""), day)
    );
  };

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden flex flex-col">
      <div className="overflow-x-auto no-scrollbar">
        <div className="min-w-[700px]">
          <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50/50">
            {weekDays.map((day) => (
              <div
                key={day}
                className="py-3 text-center text-[10px] font-black uppercase text-gray-400 tracking-widest"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {calendarDays.map((day, idx) => {
              const dayAppointments = getAppointmentsForDay(day);
              const isCurrentMonth = isSameMonth(day, monthStart);

              return (
                <div
                  key={day.toISOString()}
                  onClick={() => onDateClick(day)}
                  className={`min-h-[100px] md:min-h-[120px] p-1.5 md:p-2 border-r border-b border-gray-50 flex flex-col gap-1 cursor-pointer hover:bg-gray-50/50 transition-colors ${
                    !isCurrentMonth ? "bg-gray-50/20 opacity-40" : ""
                  } ${idx % 7 === 6 ? "border-r-0" : ""}`}
                >
                  <div className="flex justify-between items-start">
                    <span
                      className={`text-[10px] md:text-sm font-black w-5 h-5 md:w-7 md:h-7 flex items-center justify-center rounded-full ${
                        isToday(day)
                          ? "bg-[#1A237E] text-white"
                          : isCurrentMonth
                            ? "text-[#1A237E]"
                            : "text-gray-300"
                      }`}
                    >
                      {format(day, "d")}
                    </span>
                    {dayAppointments.length > 0 && (
                      <span className="text-[9px] md:text-[10px] font-semibold text-blue-600 bg-blue-50 px-1 md:px-1.5 py-0.5 rounded-md">
                        {dayAppointments.length}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 md:mt-1 space-y-1 overflow-hidden">
                    {dayAppointments.slice(0, 2).map((app) => (
                      <div
                        key={app.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onAppointmentClick(app.id);
                        }}
                        className={`px-1.5 py-0.5 md:px-2 md:py-1 text-[9px] md:text-[10px] font-semibold rounded-lg truncate border transition-all hover:scale-[1.02] ${
                          app.status === "scheduled"
                            ? "bg-blue-50 text-blue-700 border-blue-100"
                            : app.status === "completed"
                              ? "bg-green-50 text-green-700 border-green-100"
                              : "bg-red-50 text-red-700 border-red-100"
                        }`}
                      >
                        {format(new Date(app.scheduled_time || ""), "HH:mm")}{" "}
                        {app.patient_name}
                      </div>
                    ))}
                    {dayAppointments.length > 2 && (
                      <div className="text-[8px] md:text-[9px] font-black text-gray-400 pl-1 md:pl-2 uppercase italic">
                        + {dayAppointments.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
