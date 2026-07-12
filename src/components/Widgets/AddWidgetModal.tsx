import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import type { WidgetDefinition, ChartType, DataProfile } from "@/types";
import { useDashboardStore } from "@/stores/dashboardStore";
import {
  PROFILE_METRICS,
  PROFILE_LABELS,
} from "@/services/adapters/mockAdapter";

interface AddWidgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingWidget?: WidgetDefinition | null;
}

const CHART_TYPES: { value: ChartType; label: string }[] = [
  { value: "line", label: "Line" },
  { value: "bar", label: "Bar" },
  { value: "pie", label: "Pie / Donut" },
  { value: "area", label: "Area" },
  { value: "candlestick", label: "Candlestick" },
  { value: "heatmap", label: "Heatmap" },
];

const PROFILE_OPTIONS: { value: DataProfile; label: string }[] = [
  { value: "market-data", label: "Market Data" },
  { value: "system-health", label: "System Health" },
  { value: "ai-metrics", label: "AI Metrics" },
];

const DEFAULT_COLORS: Record<ChartType, string> = {
  line: "#3b82f6",
  bar: "#10b981",
  pie: "#f59e0b",
  area: "#8b5cf6",
  candlestick: "#22c55e",
  heatmap: "#ef4444",
};

let widgetCounter = Date.now();

function generateId(): string {
  return `widget-${widgetCounter++}`;
}

export function AddWidgetModal({
  isOpen,
  onClose,
  existingWidget,
}: AddWidgetModalProps) {
  const addWidget = useDashboardStore((s) => s.addWidget);
  const updateWidget = useDashboardStore((s) => s.updateWidget);
  const widgets = useDashboardStore((s) => s.widgets);

  const isEditing = !!existingWidget;

  const [chartType, setChartType] = useState<ChartType>(
    existingWidget?.chartConfig.chartType || "line",
  );
  const [dataProfile, setDataProfile] = useState<DataProfile>(
    existingWidget?.dataSource.dataProfile || "market-data",
  );
  const [metric, setMetric] = useState(
    existingWidget?.dataSource.metric || "price-action",
  );
  const [title, setTitle] = useState(existingWidget?.title || "");

  useEffect(() => {
    if (isOpen) {
      setChartType(existingWidget?.chartConfig.chartType || "line");
      setDataProfile(existingWidget?.dataSource.dataProfile || "market-data");
      setMetric(existingWidget?.dataSource.metric || "price-action");
      setTitle(
        existingWidget?.title || PROFILE_METRICS["market-data"][0].label,
      );
    }
  }, [isOpen, existingWidget]);

  useEffect(() => {
    if (!isEditing && PROFILE_METRICS[dataProfile]) {
      const firstMetric = PROFILE_METRICS[dataProfile][0];
      setMetric(firstMetric.value);
      setChartType(firstMetric.chartType);
      setTitle(firstMetric.label);
    }
  }, [dataProfile, isEditing]);

  const handleMetricChange = (newMetric: string) => {
    setMetric(newMetric);
    const found = PROFILE_METRICS[dataProfile]?.find(
      (m) => m.value === newMetric,
    );
    if (found && !isEditing) {
      setChartType(found.chartType);
      setTitle(found.label);
    }
  };

  const availableMetrics = PROFILE_METRICS[dataProfile] || [];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    if (isEditing && existingWidget) {
      updateWidget(existingWidget.id, {
        title: title.trim(),
        chartConfig: {
          ...existingWidget.chartConfig,
          chartType,
          color: DEFAULT_COLORS[chartType],
          title: title.trim(),
        },
        dataSource: {
          ...existingWidget.dataSource,
          dataProfile,
          metric,
        },
      });
    } else {
      const maxY = widgets.reduce(
        (max, w) => Math.max(max, w.position.y + w.position.h),
        0,
      );

      const newWidget: WidgetDefinition = {
        id: generateId(),
        title: title.trim(),
        chartConfig: {
          chartType,
          xKey:
            chartType === "pie" || chartType === "bar"
              ? "category"
              : "timestamp",
          yKey: "value",
          color: DEFAULT_COLORS[chartType],
          title: title.trim(),
        },
        dataSource: {
          type: "mock",
          dataProfile,
          metric,
          refreshInterval: 60000,
        },
        position: { x: 0, y: maxY, w: 6, h: 4 },
      };
      addWidget(newWidget);
    }

    onClose();
  }

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-2xl mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            {isEditing ? "Configure Widget" : "Add Widget"}
          </h2>
          <button
            onClick={onClose}
            className="rounded p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* Data Profile */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
              Data Profile
            </label>
            <select
              value={dataProfile}
              onChange={(e) => setDataProfile(e.target.value as DataProfile)}
              className="w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              {PROFILE_OPTIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {/* Metric */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
              Metric
            </label>
            <select
              value={metric}
              onChange={(e) => handleMetricChange(e.target.value)}
              className="w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              {availableMetrics.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* Chart Type */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
              Chart Type
            </label>
            <select
              value={chartType}
              onChange={(e) => setChartType(e.target.value as ChartType)}
              className="w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              {CHART_TYPES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Widget title"
              className="w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              required
            />
          </div>

          <div className="rounded-lg border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-4">
            <div className="text-xs text-gray-400 mb-2">Preview</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">
              <div className="font-medium">{title || "Untitled"}</div>
              <div className="text-xs text-gray-400 mt-1">
                {PROFILE_LABELS[dataProfile]} ·{" "}
                {CHART_TYPES.find((c) => c.value === chartType)?.label} chart
              </div>
              <div className="text-xs text-gray-400">
                {availableMetrics.find((m) => m.value === metric)?.label}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-gray-200 dark:border-gray-600 px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex-1 rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isEditing ? "Save Changes" : "Add Widget"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
