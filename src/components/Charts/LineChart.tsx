import { useMemo, memo } from "react";
import {
  LineChart as RechartsLine,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { DataPoint } from "@/types";

interface LineChartProps {
  data: DataPoint[];
  color?: string;
}

const SERIES_COLORS = ["#3b82f6", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6"];

function pivotData(data: DataPoint[]): Record<string, unknown>[] {
  const hasSeries = data.some((d) => d.series !== undefined);
  if (!hasSeries) {
    return data as unknown as Record<string, unknown>[];
  }

  const byTimestamp = new Map<string, Record<string, unknown>>();
  const seriesSet = new Set<string>();

  for (const point of data) {
    const key = point.label || point.timestamp.toString();
    if (!byTimestamp.has(key)) {
      byTimestamp.set(key, { label: key, timestamp: point.timestamp });
    }
    const row = byTimestamp.get(key)!;
    const seriesName = point.series || "value";
    row[seriesName] = point.value;
    seriesSet.add(seriesName);
  }

  return Array.from(byTimestamp.values());
}

export const LineChart = memo(function LineChart({ data, color = "#3b82f6" }: LineChartProps) {
  const records = useMemo(() => pivotData(data), [data]);
  const seriesNames = useMemo(() => {
    const hasMultiSeries = data.some((d) => d.series !== undefined);
    if (!hasMultiSeries) return ["value"];
    return [...new Set(data.filter((d) => d.series).map((d) => d.series!))];
  }, [data]);

  if (!data || data.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
        No data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsLine
        data={records}
        margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: "#9ca3af" }}
          tickLine={false}
          axisLine={{ stroke: "#374151" }}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#9ca3af" }}
          tickLine={false}
          axisLine={{ stroke: "#374151" }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#1f2937",
            border: "1px solid #374151",
            borderRadius: "8px",
            color: "#f9fafb",
            fontSize: "12px",
          }}
        />
        {seriesNames.length > 1 && (
          <Legend
            wrapperStyle={{ fontSize: "11px", color: "#9ca3af" }}
            iconType="line"
          />
        )}
        {seriesNames.map((name, i) => (
          <Line
            key={name}
            type="monotone"
            dataKey={name}
            stroke={i === 0 ? color : SERIES_COLORS[i % SERIES_COLORS.length]}
            strokeWidth={2}
            dot={false}
            activeDot={{
              r: 4,
              fill: i === 0 ? color : SERIES_COLORS[i % SERIES_COLORS.length],
            }}
          />
        ))}
      </RechartsLine>
    </ResponsiveContainer>
  );
});
