import CalendarView from "@/components/appointments/CalendarView";

export default function AdminAppointmentsPage() {
  return (
    <div className="p-8 space-y-8 bg-gray-50/50 min-h-screen">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-[28px] font-semibold text-black tracking-tight">
            Organization Schedule
          </h1>
          <p className="text-gray-400 text-[13px] font-medium font-sans">
            Manage and visualize patient appointments across the organization.
          </p>
        </div>
      </header>

      <div className="space-y-8">
        <CalendarView />
      </div>
    </div>
  );
}
