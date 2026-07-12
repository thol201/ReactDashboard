import { useState, useMemo, useRef, useEffect, memo, useCallback } from "react";
import type { HeatmapDataPoint } from "@/types";

interface HeatmapChartProps {
  data: HeatmapDataPoint[];
  color?: string;
}

interface TooltipInfo {
  x: number;
  y: number;
  point: HeatmapDataPoint;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

const PADDING = { top: 10, right: 20, bottom: 30, left: 40 };

export const HeatmapChart = memo(function HeatmapChart({ data }: HeatmapChartProps) {
  const [tooltip, setTooltip] = useState<TooltipInfo | null>(null);
  const [dims, setDims] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setDims((prev) => {
          if (prev.width === width && prev.height === height) return prev;
          return { width, height };
        });
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const valueMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const d of data) {
      map[`${d.day}-${d.hour}`] = d.value;
    }
    return map;
  }, [data]);

  const { minVal, range } = useMemo(() => {
    if (!data || data.length === 0) return { minVal: 0, range: 1 };
    const allValues = data.map((d) => d.value);
    const minVal = Math.min(...allValues);
    const maxVal = Math.max(...allValues);
    return { minVal, range: maxVal - minVal || 1 };
  }, [data]);

  const getFill = useCallback((value: number): string => {
    const t = (value - minVal) / range;
    if (t < 0.33) {
      const s = t / 0.33;
      const r = Math.round(254 - s * 15);
      const g = Math.round(242 - s * 148);
      const b = Math.round(242 - s * 174);
      return `rgb(${r},${g},${b})`;
    } else if (t < 0.66) {
      const s = (t - 0.33) / 0.33;
      const r = Math.round(239 - s * 66);
      const g = Math.round(94 - s * 26);
      const b = Math.round(68 + s * 6);
      return `rgb(${r},${g},${b})`;
    } else {
      const s = (t - 0.66) / 0.34;
      const r = Math.round(173 - s * 20);
      const g = Math.round(68 - s * 41);
      const b = Math.round(74 - s * 47);
      return `rgb(${r},${g},${b})`;
    }
  }, [minVal, range]);

  if (!data || data.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
        No data available
      </div>
    );
  }

  if (!dims || dims.width === 0 || dims.height === 0) {
    return <div ref={containerRef} className="relative h-full w-full" />;
  }

  const cellW = (dims.width - PADDING.left - PADDING.right) / 24;
  const cellH = (dims.height - PADDING.top - PADDING.bottom) / 7;

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${dims.width} ${dims.height}`}
        preserveAspectRatio="none"
      >
        {DAYS.map((day, i) => (
          <text
            key={day}
            x={PADDING.left - 6}
            y={PADDING.top + i * cellH + cellH / 2 + 4}
            textAnchor="end"
            fill="#9ca3af"
            fontSize={11}
          >
            {day}
          </text>
        ))}

        {HOURS.filter((h) => h % 3 === 0).map((h) => (
          <text
            key={h}
            x={PADDING.left + h * cellW + cellW / 2}
            y={dims.height - 6}
            textAnchor="middle"
            fill="#9ca3af"
            fontSize={10}
          >
            {h.toString().padStart(2, "0")}:00
          </text>
        ))}

        {DAYS.map((day, row) =>
          HOURS.map((hour) => {
            const key = `${day}-${hour}`;
            const value = valueMap[key];
            const fill = value !== undefined ? getFill(value) : "#1f2937";
            const x = PADDING.left + hour * cellW;
            const y = PADDING.top + row * cellH;

            return (
              <rect
                key={key}
                x={x + 1}
                y={y + 1}
                width={Math.max(0, cellW - 2)}
                height={Math.max(0, cellH - 2)}
                fill={fill}
                rx={2}
                onMouseEnter={(e) => {
                  if (value === undefined) return;
                  const rect = e.currentTarget
                    .closest("svg")!
                    .getBoundingClientRect();
                  setTooltip({
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                    point: { day, hour, value },
                  });
                }}
                onMouseLeave={() => setTooltip(null)}
                style={{ cursor: value !== undefined ? "pointer" : "default" }}
              />
            );
          }),
        )}
      </svg>

      {tooltip && (
        <div
          className="pointer-events-none absolute rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-xs text-gray-100 shadow-lg"
          style={{ left: tooltip.x + 12, top: tooltip.y - 10 }}
        >
          <div className="text-gray-400">
            {tooltip.point.day} {tooltip.point.hour.toString().padStart(2, "0")}
            :00
          </div>
          <div className="font-medium">{tooltip.point.value} ms</div>
        </div>
      )}
    </div>
  );
});
