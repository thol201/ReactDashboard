import { useDashboardStore } from "@/stores/dashboardStore";
import {
  PROFILE_LABELS,
  PROFILE_METRICS,
} from "@/services/adapters/mockAdapter";
import type { DataProfile } from "@/types";

const PROFILES: { value: DataProfile; description: string }[] = [
  {
    value: "market-data",
    description:
      "Simulated ticker prices, OHLC candles, and sector allocations — mirrors a trading API feed.",
  },
  {
    value: "system-health",
    description:
      "Service uptime percentages and request latency matrices — mirrors infrastructure monitoring.",
  },
  {
    value: "ai-metrics",
    description:
      "Token usage, model accuracy, and cost estimates — mirrors an AI observability platform.",
  },
];

export function SettingsPage() {
  const widgets = useDashboardStore((s) => s.widgets);

  function getWidgetCount(profile: DataProfile): number {
    return widgets.filter((w) => w.dataSource.dataProfile === profile).length;
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Settings
        </h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Manage data profiles and dashboard configuration.
        </p>
      </div>

      <div className="max-w-2xl space-y-6">
        {/* Data Profiles */}
        <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
            Data Profiles
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Each profile provides mock data that mirrors a real backend service.
          </p>

          <div className="mt-4 space-y-3">
            {PROFILES.map((profile) => {
              const count = getWidgetCount(profile.value);
              const metrics = PROFILE_METRICS[profile.value] || [];

              return (
                <div
                  key={profile.value}
                  className="rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-2.5 w-2.5 rounded-full bg-green-500 opacity-75" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500" />
                      </span>
                      <div>
                        <h4 className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          {PROFILE_LABELS[profile.value]}
                        </h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          {profile.description}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {count} {count === 1 ? "widget" : "widgets"}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {metrics.map((m) => (
                      <span
                        key={m.value}
                        className="inline-flex items-center rounded-full bg-white dark:bg-gray-700 px-2.5 py-0.5 text-xs text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600"
                      >
                        {m.label}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 p-3">
            <p className="text-xs text-blue-700 dark:text-blue-300">
              These profiles use mock data for demonstration. To connect real
              data sources, configure REST or WebSocket endpoints in a widget's
              data source settings.
            </p>
          </div>
        </section>

        {/* About */}
        <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
            About
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            DataViz Dashboard v1.0 — A data visualization platform built
            with React, TypeScript, and Recharts. Features 6 chart types
            across 3 data domains, drag-and-drop layout, dark/light themes,
            and CSV/PNG export.
          </p>
        </section>
      </div>
    </div>
  );
}
