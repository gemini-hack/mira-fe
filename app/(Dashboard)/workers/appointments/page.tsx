import CalendarView from "@/components/appointments/CalendarView";

export default function WorkerAppointmentsPage({
  workerId,
}: {
  workerId: string;
}) {
  return (
    <div className="max-w-6xl mx-auto p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#1A237E] tracking-tight">
            My Schedule
          </h1>
          <p className="text-gray-500 font-medium">
            Manage your patient visits and upcoming appointments
          </p>
        </div>
      </div>

      <div className="space-y-8">
        <CalendarView workerId={workerId} />
      </div>
    </div>
  );
}
