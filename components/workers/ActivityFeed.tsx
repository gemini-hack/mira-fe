import { CheckCircle2 } from "lucide-react";

export default function ActivityFeed() {
  const activities = [
    {
      name: "Emma Robson",
      action: "Successfully contacted, appointment scheduled",
      time: "2 hours ago",
    },
    {
      name: "Udene Akpan",
      action: "Family member confirmed patient is traveling",
      time: "4 hours ago",
    },
    {
      name: "Rose John",
      action: "Patient re-engaged, vitals updated",
      time: "Yesterday",
    },
  ];

  return (
    <div className="bg-white border border-[#F3F4F6] rounded-3xl p-8">
      <h3 className="text-xl font-bold text-[#111827] mb-8">Recent Activity</h3>
      <div className="space-y-8">
        {activities.map((item, idx) => (
          <div key={idx} className="flex gap-4">
            <div className="mt-1">
              <CheckCircle2 size={20} className="text-[#10B981]" />
            </div>
            <div>
              <p className="font-bold text-[#111827]">{item.name}</p>
              <p className="text-sm text-[#4B5563] mt-1">{item.action}</p>
              <p className="text-xs text-[#9CA3AF] mt-1 font-medium">
                {item.time}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
