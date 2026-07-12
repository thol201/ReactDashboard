import { useMemo, useRef, useState, useEffect, useCallback } from "react";
import GridLayout from "react-grid-layout";
import type { Layout } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { useDashboardStore } from "@/stores/dashboardStore";
import { ChartWidget } from "./ChartWidget";

export function DashboardGrid() {
  const widgets = useDashboardStore((s) => s.widgets);

  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1200);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth((prev) => {
          const newWidth = entry.contentRect.width;
          return Math.abs(prev - newWidth) > 5 ? newWidth : prev;
        });
      }
    });

    observer.observe(el);
    setContainerWidth(el.getBoundingClientRect().width);

    return () => observer.disconnect();
  }, []);

  const layout: Layout[] = useMemo(
    () =>
      widgets.map((w) => ({
        i: w.id,
        x: w.position.x,
        y: w.position.y,
        w: w.position.w,
        h: w.position.h,
        minW: 3,
        minH: 3,
      })),
    [widgets],
  );

  const syncAllWidgetPositions = useDashboardStore((s) => s.syncAllWidgetPositions);

  const onLayoutChange = useCallback(
    (layout: Layout[]) => {
      syncAllWidgetPositions(layout);
    },
    [syncAllWidgetPositions],
  );

  if (widgets.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700">
        <svg
          className="h-10 w-10 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
          />
        </svg>
        <p className="text-gray-400 dark:text-gray-500">
          No widgets yet. Click{" "}
          <span className="font-medium text-primary-500">+ Add Widget</span> in
          the sidebar to get started.
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="min-h-[400px]">
      <GridLayout
        className="layout"
        layout={layout}
        cols={12}
        rowHeight={80}
        width={containerWidth}
        onLayoutChange={onLayoutChange}
        draggableHandle=".drag-handle"
        compactType="vertical"
        preventCollision={false}
        isBounded
        isResizable
        isDraggable
      >
        {widgets.map((widget) => (
          <div
            key={widget.id}
            className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm overflow-hidden"
          >
            <ChartWidget widget={widget} />
          </div>
        ))}
      </GridLayout>
    </div>
  );
}
