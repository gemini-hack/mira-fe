import { PulseIcon as Activity } from "@phosphor-icons/react";

export default function QueueHeader() {
  return (
    <div className="bg-[#EFF6FF] border border-[#DBEAFE] rounded-2xl p-4 flex items-start gap-4 mb-8">
      <div className="p-2 bg-white rounded-lg border border-gray-200">
        <Activity size={20} weight="duotone" className="text-[#2563EB]" />
      </div>
      <div>
        <h3 className="text-[#1E40AF] font-semibold text-sm">
          Focus on what matters
        </h3>
        <p className="text-[#60A5FA] text-xs mt-0.5">
          This list shows patients who haven&apos;t engaged recently or may need
          support
        </p>
      </div>
    </div>
  );
}
