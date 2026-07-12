import { create } from "zustand";
import type { WidgetDefinition, ThemeMode, GridPosition } from "@/types";

interface DashboardState {
  widgets: WidgetDefinition[];
  theme: ThemeMode;
  activeTimeRange: string;

  addWidget: (widget: WidgetDefinition) => void;
  removeWidget: (id: string) => void;
  updateWidget: (id: string, updates: Partial<WidgetDefinition>) => void;
  updateWidgetPosition: (id: string, position: GridPosition) => void;
  syncAllWidgetPositions: (positions: Array<{ i: string; x: number; y: number; w: number; h: number }>) => void;
  updateWidgetDataSource: (id: string, url: string) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setActiveTimeRange: (range: string) => void;
}

const defaultWidgets: WidgetDefinition[] = [
  {
    id: "market-line",
    title: "Price Action",
    chartConfig: {
      chartType: "line",
      xKey: "timestamp",
      yKey: "value",
      color: "#3b82f6",
      title: "Price Action",
    },
    dataSource: {
      type: "mock",
      dataProfile: "market-data",
      metric: "price-action",
      refreshInterval: 30000,
    },
    position: { x: 0, y: 0, w: 6, h: 4 },
  },
  {
    id: "market-candle",
    title: "Volume & Price",
    chartConfig: {
      chartType: "candlestick",
      xKey: "timestamp",
      yKey: "close",
      color: "#22c55e",
      title: "Volume & Price",
    },
    dataSource: {
      type: "mock",
      dataProfile: "market-data",
      metric: "volume-ohlc",
      refreshInterval: 60000,
    },
    position: { x: 6, y: 0, w: 6, h: 4 },
  },
  {
    id: "market-pie",
    title: "Sector Breakdown",
    chartConfig: {
      chartType: "pie",
      xKey: "category",
      yKey: "value",
      color: "#f59e0b",
      title: "Sector Breakdown",
    },
    dataSource: {
      type: "mock",
      dataProfile: "market-data",
      metric: "sector-breakdown",
      refreshInterval: 120000,
    },
    position: { x: 0, y: 4, w: 4, h: 4 },
  },
  {
    id: "health-area",
    title: "Service Uptime",
    chartConfig: {
      chartType: "area",
      xKey: "timestamp",
      yKey: "value",
      color: "#8b5cf6",
      title: "Service Uptime",
    },
    dataSource: {
      type: "mock",
      dataProfile: "system-health",
      metric: "service-uptime",
      refreshInterval: 60000,
    },
    position: { x: 4, y: 4, w: 4, h: 4 },
  },
  {
    id: "health-heatmap",
    title: "Latency Overview",
    chartConfig: {
      chartType: "heatmap",
      xKey: "hour",
      yKey: "value",
      color: "#ef4444",
      title: "Latency Overview",
    },
    dataSource: {
      type: "mock",
      dataProfile: "system-health",
      metric: "latency-overview",
      refreshInterval: 300000,
    },
    position: { x: 8, y: 4, w: 4, h: 4 },
  },
  {
    id: "ai-bar",
    title: "Token Usage by Model",
    chartConfig: {
      chartType: "bar",
      xKey: "category",
      yKey: "value",
      color: "#06b6d4",
      title: "Token Usage by Model",
    },
    dataSource: {
      type: "mock",
      dataProfile: "ai-metrics",
      metric: "token-usage",
      refreshInterval: 120000,
    },
    position: { x: 0, y: 8, w: 6, h: 4 },
  },
];

export const useDashboardStore = create<DashboardState>((set) => ({
  widgets: defaultWidgets,
  theme: (localStorage.getItem("theme") as ThemeMode) || "dark",
  activeTimeRange: "1H",

  addWidget: (widget) =>
    set((state) => ({ widgets: [...state.widgets, widget] })),

  removeWidget: (id) =>
    set((state) => ({ widgets: state.widgets.filter((w) => w.id !== id) })),

  updateWidget: (id, updates) =>
    set((state) => ({
      widgets: state.widgets.map((w) =>
        w.id === id ? { ...w, ...updates } : w,
      ),
    })),

  updateWidgetPosition: (id, position) =>
    set((state) => ({
      widgets: state.widgets.map((w) => (w.id === id ? { ...w, position } : w)),
    })),

  syncAllWidgetPositions: (positions) =>
    set((state) => {
      const posMap = new Map(positions.map((p) => [p.i, { x: p.x, y: p.y, w: p.w, h: p.h }]));
      let changed = false;
      const next = state.widgets.map((w) => {
        const pos = posMap.get(w.id);
        if (!pos) return w;
        const { x, y, w: pw, h } = w.position;
        if (x !== pos.x || y !== pos.y || pw !== pos.w || h !== pos.h) {
          changed = true;
          return { ...w, position: pos };
        }
        return w;
      });
      return changed ? { widgets: next } : {};
    }),

  updateWidgetDataSource: (id, url) =>
    set((state) => ({
      widgets: state.widgets.map((w) =>
        w.id === id ? { ...w, dataSource: { ...w.dataSource, url } } : w,
      ),
    })),

  setTheme: (theme) => {
    localStorage.setItem("theme", theme);
    set({ theme });
  },

  toggleTheme: () =>
    set((state) => {
      const theme = state.theme === "light" ? "dark" : "light";
      localStorage.setItem("theme", theme);
      return { theme };
    }),

  setActiveTimeRange: (range) => set({ activeTimeRange: range }),
}));
