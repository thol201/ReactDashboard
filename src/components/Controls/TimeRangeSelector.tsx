import { useDashboardStore } from "@/stores/dashboardStore";

const RANGES = [
  { label: "1M", value: "1M" },
  { label: "5M", value: "5M" },
  { label: "1H", value: "1H" },
  { label: "1D", value: "1D" },
  { label: "ALL", value: "ALL" },
];

export function TimeRangeSelector() {
  const activeTimeRange = useDashboardStore((s) => s.activeTimeRange);
  const setActiveTimeRange = useDashboardStore((s) => s.setActiveTimeRange);

  return (
    <div className="flex items-center rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-0.5">
      {RANGES.map((range) => (
        <button
          key={range.value}
          onClick={() => setActiveTimeRange(range.value)}
          className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
            activeTimeRange === range.value
              ? "bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 shadow-sm"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          }`}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
}
