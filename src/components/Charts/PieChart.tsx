import { memo } from "react";
import {
  PieChart as RechartsPie,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { CategoricalDataPoint } from "@/types";

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#f97316",
];

interface PieChartProps {
  data: CategoricalDataPoint[];
  color?: string;
}

export const PieChart = memo(function PieChart({ data }: PieChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
        No data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsPie margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius="25%"
          outerRadius="75%"
          paddingAngle={2}
          dataKey="value"
          nameKey="category"
        >
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: "#1f2937",
            border: "1px solid #374151",
            borderRadius: "8px",
            color: "#f9fafb",
            fontSize: "12px",
          }}
        />
        <Legend
          wrapperStyle={{ fontSize: "11px", color: "#9ca3af" }}
          iconType="circle"
        />
      </RechartsPie>
    </ResponsiveContainer>
  );
});
