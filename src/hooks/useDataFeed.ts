import { useEffect, useCallback } from "react";
import type { DataSourceConfig } from "@/types";
import { useDataStore } from "@/stores/dataStore";
import { useDashboardStore } from "@/stores/dashboardStore";
import { mockAdapter } from "@/services/adapters/mockAdapter";
import { useWebSocket } from "./useWebSocket";

interface UseDataFeedReturn {
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useDataFeed(
  widgetId: string,
  config: DataSourceConfig,
): UseDataFeedReturn {
  const setWidgetData = useDataStore((s) => s.setWidgetData);
  const setWidgetLoading = useDataStore((s) => s.setWidgetLoading);
  const setWidgetError = useDataStore((s) => s.setWidgetError);
  const isLoading = useDataStore((s) => s.loadingByWidget[widgetId]) || false;
  const error = useDataStore((s) => s.errorByWidget[widgetId]) || null;
  const activeTimeRange = useDashboardStore((s) => s.activeTimeRange);

  const { type, url, refreshInterval, dataProfile, metric } = config;

  const wsUrl = type === "websocket" ? url || null : null;
  const { lastMessage, status } = useWebSocket(wsUrl);

  const fetchData = useCallback(async () => {
    setWidgetLoading(widgetId, true);
    try {
      const data = await mockAdapter.fetch(
        { type, dataProfile, metric, refreshInterval, url },
        activeTimeRange as import("@/types").TimeRange,
      );
      setWidgetData(widgetId, data);
    } catch (err) {
      setWidgetError(
        widgetId,
        err instanceof Error ? err.message : "Failed to fetch data",
      );
    }
  }, [
    widgetId,
    type,
    dataProfile,
    metric,
    refreshInterval,
    url,
    activeTimeRange,
    setWidgetData,
    setWidgetLoading,
    setWidgetError,
  ]);

  useEffect(() => {
    if (type === "mock") {
      fetchData();
      const interval = setInterval(fetchData, refreshInterval || 60000);
      return () => clearInterval(interval);
    }

    if (type === "rest" && url) {
      fetchData();
      const interval = setInterval(fetchData, refreshInterval || 60000);
      return () => clearInterval(interval);
    }
  }, [type, url, refreshInterval, fetchData]);

  useEffect(() => {
    if (type === "websocket" && lastMessage && status === "connected") {
      setWidgetData(
        widgetId,
        Array.isArray(lastMessage) ? lastMessage : [lastMessage],
      );
    }
  }, [type, lastMessage, status, widgetId, setWidgetData]);

  return {
    isLoading,
    error,
    refresh: fetchData,
  };
}
