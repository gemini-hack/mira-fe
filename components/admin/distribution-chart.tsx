"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { name: "Dr. Sarah", cases: 14 },
  { name: "Nurse James", cases: 21 },
  { name: "Dr. Kunle", cases: 18 },
  { name: "Nurse Amina", cases: 9 },
  { name: "Dr. Chen", cases: 25 },
  { name: "Dr. Benson", cases: 12 },
];

export default function CaseDistributionChart() {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#F3F4F6"
        />
        <XAxis
          dataKey="name"
          axisLine={false}
          tickLine={false}
          tick={{ fill: "#9CA3AF", fontSize: 12 }}
          dy={10}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: "#9CA3AF", fontSize: 12 }}
        />
        <Tooltip
          cursor={{ fill: "#F8F9FC" }}
          contentStyle={{
            borderRadius: "8px",
            border: "none",
            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
          }}
        />
        <Bar
          dataKey="cases"
          fill="#1A237E"
          radius={[6, 6, 0, 0]}
          barSize={32}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
