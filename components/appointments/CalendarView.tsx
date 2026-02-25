"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  format,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  startOfDay,
  endOfDay,
} from "date-fns";
import { appointmentsApi, Appointment } from "@/app/lib/api/appointments";
import CalendarHeader, { CalendarViewType } from "./CalendarHeader";
import MonthView from "./MonthView";
import WeekView from "./WeekView";
import CalendarSkeleton from "./CalendarSkeleton";
import CreateAppointmentModal from "./CreateAppointmentModal";
import AppointmentDetailsModal from "./AppointmentDetailsModal";
import {
  UserIcon,
  CalendarBlankIcon as CalendarIcon,
} from "@phosphor-icons/react";

interface CalendarViewProps {
  workerId?: string;
}

export default function CalendarView({ workerId }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<CalendarViewType>("month");
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  const [patientFilter] = useState<string | undefined>();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedInitialDate, setSelectedInitialDate] = useState<
    string | undefined
  >();
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<
    string | null
  >(null);

  /* ---------------- 1. DATA FETCHING ---------------- */

  const getRange = () => {
    let start, end;
    if (view === "month") {
      start = startOfWeek(startOfMonth(currentDate));
      end = endOfWeek(endOfMonth(currentDate));
    } else if (view === "week") {
      start = startOfWeek(currentDate);
      end = endOfWeek(currentDate);
    } else {
      start = startOfDay(currentDate);
      end = endOfDay(currentDate);
    }
    return { start, end };
  };

  const { start, end } = getRange();

  const { data: appointmentsRes, isLoading } = useQuery({
    queryKey: [
      "appointments",
      "calendar",
      format(start, "yyyy-MM-dd"),
      format(end, "yyyy-MM-dd"),
      workerId,
      statusFilter,
      patientFilter,
    ],
    queryFn: () =>
      appointmentsApi.list({
        from_date: start.toISOString(),
        to_date: end.toISOString(),
        worker_id: workerId,
        status: statusFilter,
        patient_id: patientFilter,
      }),
  });

  const appointments = appointmentsRes?.items || [];

  /* ---------------- 2. HANDLERS ---------------- */

  const handleNavigate = (direction: "prev" | "next" | "today") => {
    if (direction === "today") {
      setCurrentDate(new Date());
      return;
    }

    const map = {
      month: { prev: subMonths, next: addMonths },
      week: { prev: subWeeks, next: addWeeks },
      day: { prev: subDays, next: addDays },
      list: { prev: subMonths, next: addMonths },
    };

    const fn = map[view][direction];
    setCurrentDate(fn(currentDate, 1));
  };

  const handleDateClick = (date: Date) => {
    // If clicking a date in month view, maybe switch to day view or open modal
    setSelectedInitialDate(date.toISOString().slice(0, 16));
    setIsCreateModalOpen(true);
  };

  const handleAppointmentClick = (id: string) => {
    setSelectedAppointmentId(id);
  };

  /* ---------------- 3. RENDERERS ---------------- */

  const renderCurrentView = () => {
    if (isLoading) {
      return <CalendarSkeleton view={view} />;
    }

    switch (view) {
      case "month":
        return (
          <MonthView
            currentDate={currentDate}
            appointments={appointments}
            onDateClick={handleDateClick}
            onAppointmentClick={handleAppointmentClick}
          />
        );
      case "week":
        return (
          <WeekView
            key={`week-${currentDate.toISOString()}`}
            currentDate={currentDate}
            appointments={appointments}
            onSlotClick={handleDateClick}
            onAppointmentClick={handleAppointmentClick}
            view="week"
          />
        );
      case "day":
        return (
          <WeekView
            key={`day-${currentDate.toISOString()}`}
            currentDate={currentDate}
            appointments={appointments}
            onSlotClick={handleDateClick}
            onAppointmentClick={handleAppointmentClick}
            view="day"
          />
        );
      case "list":
        return (
          <ListView
            appointments={appointments}
            onAppointmentClick={handleAppointmentClick}
            hideProvider={!!workerId}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-full px-1 md:px-0">
      <CalendarHeader
        currentDate={currentDate}
        view={view}
        statusFilter={statusFilter}
        onNavigate={handleNavigate}
        onViewChange={setView}
        onStatusChange={setStatusFilter}
        onCreateClick={() => setIsCreateModalOpen(true)}
      />
      <div className="flex-1 mt-2 md:mt-4">{renderCurrentView()}</div>

      <CreateAppointmentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        initialDateTime={selectedInitialDate}
      />

      <AppointmentDetailsModal
        appointmentId={selectedAppointmentId}
        onClose={() => setSelectedAppointmentId(null)}
      />
    </div>
  );
}

function ListView({
  appointments,
  onAppointmentClick,
  hideProvider = false,
}: {
  appointments: Appointment[];
  onAppointmentClick: (id: string) => void;
  hideProvider?: boolean;
}) {
  if (appointments.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-lg border-2 border-dashed border-gray-200 flex flex-col items-center justify-center">
        <CalendarIcon
          className="text-gray-200 mb-4"
          size={64}
          weight="duotone"
        />
        <p className="text-gray-400 font-semibold uppercase text-xs tracking-widest text-[10px]">
          No appointments scheduled
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="divide-y divide-gray-50">
        {appointments.map((app) => (
          <div
            key={app.id}
            onClick={() => onAppointmentClick(app.id)}
            className="px-8 py-5 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-all group"
          >
            <div className="flex items-center gap-8">
              <div className="text-sm font-black text-[#1A237E] w-32">
                {format(new Date(app.scheduled_time || ""), "MMM d, HH:mm")}
              </div>
              <div className="flex items-center gap-4">
                <div className="p-2 bg-gray-50 rounded-lg text-blue-700">
                  <UserIcon size={18} weight="duotone" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">
                    {app.patient_name}
                  </div>
                  {!hideProvider && (
                    <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest">
                      Provider: {app.worker_name}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div
              className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase border ${
                app.status === "scheduled"
                  ? "bg-blue-50 text-blue-600 border-blue-100"
                  : app.status === "completed"
                    ? "bg-green-50 text-green-600 border-green-100"
                    : "bg-red-50 text-red-600 border-red-100"
              }`}
            >
              {app.status}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
