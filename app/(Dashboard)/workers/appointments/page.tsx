"use client";

import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { appointmentsApi } from "@/app/lib/api/appointments";
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/button";

export default function WorkerAppointmentsPage({
  workerId,
}: {
  workerId: string;
}) {
  const queryClient = useQueryClient();

  type AppointmentStatus = "scheduled" | "completed" | "no-show" | string;

  interface Appointment {
    id: string;
    patient_name: string;
    appointment_date: string;
    patient_id: string;
    reason?: string;
    status: AppointmentStatus;
  }

  const { data, isLoading } = useQuery<Appointment[] | { data: Appointment[] }>(
    {
      queryKey: ["appointments", "worker", workerId],
      queryFn: () => appointmentsApi.list({ worker_id: workerId }),
    }
  );

  // normalize response so `appointments` is always an array
  const appointments: Appointment[] = Array.isArray(data)
    ? data
    : (data?.data ?? []);

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      action,
    }: {
      id: string;
      action: "complete" | "no-show";
    }) =>
      action === "complete"
        ? appointmentsApi.markCompleted(id)
        : appointmentsApi.markNoShow(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["appointments", "worker", workerId],
      });
      toast.success("Appointment status updated");
    },
  });

  if (isLoading)
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-blue-600" />
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Schedule</h1>
          <p className="text-gray-500">Manage your patient visits for today</p>
        </div>
        <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-xl text-sm font-medium">
          {appointments.length || 0} Appointments
        </div>
      </div>

      <div className="grid gap-4">
        {appointments.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed">
            <Calendar className="mx-auto text-gray-300 mb-2" size={40} />
            <p className="text-gray-400">No appointments scheduled for you.</p>
          </div>
        ) : (
          appointments.map((app) => (
            <div
              key={app.id}
              className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center justify-between group hover:border-blue-200 transition-all"
            >
              <div className="flex gap-4 items-start">
                <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                  <Calendar size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-900">
                    {app.patient_name}
                  </h3>
                  <div className="flex flex-wrap gap-4 mt-1 text-sm text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <Clock size={14} />{" "}
                      {new Date(app.appointment_date).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin size={14} /> Patient UID: {app.patient_id}
                    </span>
                  </div>
                  {app.reason && (
                    <p className="mt-2 text-sm text-gray-600 italic">
                      &quot;{app.reason}&quot;
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {app.status === "scheduled" ? (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-orange-600 border-orange-100 hover:bg-orange-50"
                      onClick={() =>
                        statusMutation.mutate({ id: app.id, action: "no-show" })
                      }
                    >
                      <XCircle size={16} className="mr-1" /> No Show
                    </Button>
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 text-white"
                      onClick={() =>
                        statusMutation.mutate({
                          id: app.id,
                          action: "complete",
                        })
                      }
                    >
                      <CheckCircle2 size={16} className="mr-1" /> Complete
                    </Button>
                  </div>
                ) : (
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase self-end ${
                      app.status === "completed"
                        ? "bg-green-50 text-green-600"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {app.status}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
