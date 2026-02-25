"use client";

import React from "react";
import { AreaChart, Area, BarChart, Bar, ResponsiveContainer } from "recharts";
import { InfoIcon } from "@phosphor-icons/react";
import { Skeleton } from "@/components/ui/Skeleton";

interface ChartData {
  value: number;
}

interface EnhancedStatCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  infoText?: string;
  chartType?: "area" | "bar";
  chartData?: ChartData[];
  chartColor?: string;
  icon?: React.ReactNode;
  rightLabel?: string;
  metrics?: { label: string; value: string | number; color: string }[];
  isLoading?: boolean;
}

export default function EnhancedStatCard({
  title,
  value,
  subtext,
  infoText,
  chartType,
  chartData,
  chartColor = "#8884d8",
  icon,
  rightLabel,
  metrics,
  isLoading,
}: EnhancedStatCardProps) {
  return (
    <div className="bg-white p-6 rounded-[24px] border border-gray-200 flex flex-col h-full transition-all">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          {icon && <span className="text-indigo-500">{icon}</span>}
          <h3 className="text-[13px] font-medium text-black">{title}</h3>
        </div>
        {rightLabel && (
          <button className="text-[11px] font-medium text-gray-400 hover:text-black transition-colors uppercase tracking-wider">
            {rightLabel}
          </button>
        )}
      </div>

      {/* Main Content */}
      <div className="flex flex-1 items-end justify-between gap-4">
        <div className="flex flex-col">
          <div className="text-[28px] font-semibold text-black leading-none mb-2">
            {isLoading ? <Skeleton className="h-8 w-16" /> : value}
          </div>
          <div className="flex items-center gap-1.5 text-gray-400">
            <span className="text-[13px] font-medium">
              {isLoading ? <Skeleton className="h-4 w-24" /> : subtext}
            </span>
            {!isLoading && infoText && (
              <div className="relative group/info">
                <InfoIcon
                  size={14}
                  weight="duotone"
                  className="cursor-help text-gray-300 hover:text-gray-500 transition-colors"
                />
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-2 bg-gray-900 text-white text-[11px] font-medium rounded-lg opacity-0 invisible group-hover/info:opacity-100 group-hover/info:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none">
                  {infoText}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-l-transparent border-r-transparent border-b-gray-900" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mini Chart */}
        {chartType && chartData && !isLoading && (
          <div className="w-[120px] h-[60px]">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "area" ? (
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient
                      id={`gradient-${title}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor={chartColor}
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="95%"
                        stopColor={chartColor}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={chartColor}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill={`url(#gradient-${title})`}
                  />
                </AreaChart>
              ) : (
                <BarChart data={chartData}>
                  <Bar
                    dataKey="value"
                    fill={chartColor}
                    radius={[4, 4, 0, 0]}
                    barSize={6}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        )}

        {/* Metrics (for Activity style) */}
        {metrics && (
          <div className="flex items-center gap-6">
            {metrics.map((m) => (
              <div key={m.label} className="flex flex-col items-center">
                <div className="text-[18px] font-semibold text-black mb-1">
                  {isLoading ? <Skeleton className="h-6 w-8" /> : m.value}
                </div>
                <div className="flex items-center gap-1.5">
                  {!isLoading && (
                    <div
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: m.color }}
                    />
                  )}
                  <span className="text-[11px] font-medium text-black uppercase">
                    {isLoading ? <Skeleton className="h-3 w-10" /> : m.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
