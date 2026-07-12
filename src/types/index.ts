export interface DataPoint {
  timestamp: number;
  value: number;
  label?: string;
  series?: string;
}

export interface OHLCDataPoint {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface CategoricalDataPoint {
  category: string;
  value: number;
  color?: string;
}

export interface HeatmapDataPoint {
  day: string;
  hour: number;
  value: number;
}

export type ChartType =
  "line" | "bar" | "pie" | "area" | "candlestick" | "heatmap";

export type DataSourceType = "mock" | "rest" | "websocket";

export type DataProfile = "market-data" | "system-health" | "ai-metrics";

export type TimeRange = "1M" | "5M" | "1H" | "1D" | "ALL";

export interface DataSourceConfig {
  type: DataSourceType;
  url?: string;
  refreshInterval?: number;
  dataProfile?: DataProfile;
  metric?: string;
}

export interface ChartConfig {
  chartType: ChartType;
  xKey: string;
  yKey: string;
  color: string;
  title: string;
}

export interface WidgetDefinition {
  id: string;
  title: string;
  chartConfig: ChartConfig;
  dataSource: DataSourceConfig;
  position: GridPosition;
}

export interface GridPosition {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DashboardLayout {
  widgets: WidgetDefinition[];
}

export type ThemeMode = "light" | "dark";

export type AnyWidgetDataPoint =
  DataPoint | OHLCDataPoint | CategoricalDataPoint | HeatmapDataPoint;

export interface DataAdapter {
  fetch(
    config: DataSourceConfig,
    timeRange: TimeRange,
  ): Promise<AnyWidgetDataPoint[]>;
}

export const TIME_RANGE_MS: Record<TimeRange, number> = {
  "1M": 60_000,
  "5M": 300_000,
  "1H": 3_600_000,
  "1D": 86_400_000,
  ALL: Infinity,
};
