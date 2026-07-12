import { useState, useRef, useEffect, memo, useMemo } from "react";
import type { OHLCDataPoint } from "@/types";

interface CandlestickChartProps {
  data: OHLCDataPoint[];
  color?: string;
}

interface TooltipInfo {
  x: number;
  y: number;
  point: OHLCDataPoint;
}

const PADDING = { top: 10, right: 20, bottom: 30, left: 60 };

export const CandlestickChart = memo(function CandlestickChart({ data }: CandlestickChartProps) {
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

  const { minPrice, maxPrice, priceRange } = useMemo(() => {
    if (!data || data.length === 0) return { minPrice: 0, maxPrice: 0, priceRange: 1 };
    const highs = data.map((d) => d.high);
    const lows = data.map((d) => d.low);
    const min = Math.min(...lows);
    const max = Math.max(...highs);
    return { minPrice: min, maxPrice: max, priceRange: max - min || 1 };
  }, [data]);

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

  const chartWidth = dims.width - PADDING.left - PADDING.right;
  const chartHeight = dims.height - PADDING.top - PADDING.bottom;

  const candleWidth = Math.max(2, Math.min(12, chartWidth / data.length - 2));
  const gap = chartWidth / data.length;

  const scaleY = (price: number) =>
    PADDING.top + chartHeight * (1 - (price - minPrice) / priceRange);

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${dims.width} ${dims.height}`}
        preserveAspectRatio="none"
      >
        {Array.from({ length: 5 }, (_, i) => {
          const y = PADDING.top + (chartHeight * i) / 4;
          const price = maxPrice - ((maxPrice - minPrice) * i) / 4;
          return (
            <g key={i}>
              <line
                x1={PADDING.left}
                y1={y}
                x2={dims.width - PADDING.right}
                y2={y}
                stroke="#374151"
                strokeOpacity={0.3}
                strokeDasharray="3 3"
              />
              <text
                x={PADDING.left - 6}
                y={y + 4}
                textAnchor="end"
                fill="#9ca3af"
                fontSize={11}
              >
                {price.toFixed(1)}
              </text>
            </g>
          );
        })}

        {data.map((point, i) => {
          const x = PADDING.left + i * gap + gap / 2;
          const isGreen = point.close >= point.open;
          const bodyColor = isGreen ? "#22c55e" : "#ef4444";
          const bodyTop = scaleY(Math.max(point.open, point.close));
          const bodyBottom = scaleY(Math.min(point.open, point.close));
          const bodyHeight = Math.max(1, bodyBottom - bodyTop);
          const wickTop = scaleY(point.high);
          const wickBottom = scaleY(point.low);

          return (
            <g key={i}>
              <line
                x1={x}
                y1={wickTop}
                x2={x}
                y2={wickBottom}
                stroke={bodyColor}
                strokeWidth={1}
              />
              <rect
                x={x - candleWidth / 2}
                y={bodyTop}
                width={candleWidth}
                height={bodyHeight}
                fill={bodyColor}
                rx={1}
                onMouseEnter={(e) => {
                  const rect = e.currentTarget
                    .closest("svg")!
                    .getBoundingClientRect();
                  setTooltip({
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                    point,
                  });
                }}
                onMouseLeave={() => setTooltip(null)}
                style={{ cursor: "pointer" }}
              />
              {point.volume && (
                <rect
                  x={x - candleWidth / 2}
                  y={dims.height - PADDING.bottom + 10}
                  width={candleWidth}
                  height={Math.max(1, (point.volume / 2_500_000) * 20)}
                  fill="#6b7280"
                  opacity={0.5}
                  rx={1}
                />
              )}
            </g>
          );
        })}

        {data
          .filter((_, i) => i % Math.max(1, Math.floor(data.length / 6)) === 0)
          .map((point, i) => {
            const x =
              PADDING.left +
              i * gap * Math.max(1, Math.floor(data.length / 6)) +
              gap / 2;
            return (
              <text
                key={i}
                x={x}
                y={dims.height - 8}
                textAnchor="middle"
                fill="#9ca3af"
                fontSize={10}
              >
                {new Date(point.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </text>
            );
          })}
      </svg>

      {tooltip && (
        <div
          className="pointer-events-none absolute rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-xs text-gray-100 shadow-lg"
          style={{ left: tooltip.x + 12, top: tooltip.y - 10 }}
        >
          <div className="mb-1 text-gray-400">
            {new Date(tooltip.point.timestamp).toLocaleString()}
          </div>
          <div>O: {tooltip.point.open.toFixed(2)}</div>
          <div>H: {tooltip.point.high.toFixed(2)}</div>
          <div>L: {tooltip.point.low.toFixed(2)}</div>
          <div>C: {tooltip.point.close.toFixed(2)}</div>
          {tooltip.point.volume && (
            <div>Vol: {tooltip.point.volume.toLocaleString()}</div>
          )}
        </div>
      )}
    </div>
  );
});
