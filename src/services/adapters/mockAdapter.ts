import type {
  DataPoint,
  OHLCDataPoint,
  CategoricalDataPoint,
  HeatmapDataPoint,
  DataSourceConfig,
  TimeRange,
  DataAdapter,
} from "@/types";
import { TIME_RANGE_MS } from "@/types";

function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STABLE_BASE_TIME = new Date("2026-07-08T12:00:00").getTime();

const timeFormatter = new Intl.DateTimeFormat([], {
  hour: "2-digit",
  minute: "2-digit",
});

function hashStr(s: string): number {
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = ((hash << 5) - hash + s.charCodeAt(i)) | 0;
  }
  return hash >>> 0;
}

function createSeededRand(
  profile: string,
  metric: string,
  timeRange: TimeRange,
): () => number {
  return mulberry32(hashStr(`${profile}:${metric}:${timeRange}`) + 42);
}

function getPointCount(timeRange: TimeRange): number {
  switch (timeRange) {
    case "1M":
      return 12;
    case "5M":
      return 30;
    case "1H":
      return 60;
    case "1D":
      return 48;
    case "ALL":
      return 100;
  }
}

function getIntervalMs(timeRange: TimeRange): number {
  const duration = TIME_RANGE_MS[timeRange];
  const count = getPointCount(timeRange);
  return duration === Infinity ? 300_000 : duration / count;
}

function generatePriceAction(
  timeRange: TimeRange,
  rand: () => number,
): DataPoint[] {
  const count = getPointCount(timeRange);
  const interval = getIntervalMs(timeRange);
  const points: DataPoint[] = [];

  let aapl = 178;
  let msft = 415;

  for (let i = 0; i < count; i++) {
    aapl += (rand() - 0.48) * 4;
    aapl = Math.max(aapl, 50);
    msft += (rand() - 0.47) * 6;
    msft = Math.max(msft, 100);

    const ts = STABLE_BASE_TIME - (count - i) * interval;
    const label = timeFormatter.format(new Date(ts));

    points.push({
      timestamp: ts,
      value: Math.round(aapl * 100) / 100,
      label,
      series: "AAPL",
    });
    points.push({
      timestamp: ts,
      value: Math.round(msft * 100) / 100,
      label,
      series: "MSFT",
    });
  }

  return points;
}

function generateVolumeOHLC(
  timeRange: TimeRange,
  rand: () => number,
): OHLCDataPoint[] {
  const count = getPointCount(timeRange);
  const interval = getIntervalMs(timeRange);
  const points: OHLCDataPoint[] = [];

  let close = 150;

  for (let i = 0; i < count; i++) {
    const change = (rand() - 0.5) * 8;
    const open = close;
    close = open + change;
    const high = Math.max(open, close) * (1 + rand() * 0.025);
    const low = Math.min(open, close) * (1 - rand() * 0.025);
    const volume = Math.floor(500_000 + rand() * 2_000_000);

    points.push({
      timestamp: STABLE_BASE_TIME - (count - i) * interval,
      open: Math.round(open * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      close: Math.round(close * 100) / 100,
      volume,
    });
  }

  return points;
}

function generateSectorBreakdown(rand: () => number): CategoricalDataPoint[] {
  const sectors = [
    { category: "Technology", base: 35 },
    { category: "Healthcare", base: 20 },
    { category: "Finance", base: 18 },
    { category: "Energy", base: 12 },
    { category: "Consumer", base: 10 },
    { category: "Industrial", base: 5 },
  ];

  let remaining = 100;
  return sectors.map((s, i) => {
    const variance = (rand() - 0.5) * 6;
    const value =
      i === sectors.length - 1
        ? Math.max(remaining, 1)
        : Math.round((s.base + variance) * 10) / 10;
    remaining -= value;
    return { category: s.category, value: Math.max(value, 0) };
  });
}

function generateServiceUptime(
  timeRange: TimeRange,
  rand: () => number,
): DataPoint[] {
  const count = getPointCount(timeRange);
  const interval = getIntervalMs(timeRange);
  const points: DataPoint[] = [];

  const services = ["API Gateway", "Database", "Cache"];
  const bases: Record<string, number> = {
    "API Gateway": 99.5,
    Database: 99.9,
    Cache: 99.7,
  };

  for (let i = 0; i < count; i++) {
    for (const svc of services) {
      const value = Math.min(
        100,
        Math.max(95, bases[svc] + (rand() - 0.5) * 3),
      );
      const ts = STABLE_BASE_TIME - (count - i) * interval;
      const label = new Date(ts).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      points.push({
        timestamp: ts,
        value: Math.round(value * 100) / 100,
        label,
        series: svc,
      });
    }
  }

  return points;
}

function generateLatencyOverview(rand: () => number): HeatmapDataPoint[] {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const points: HeatmapDataPoint[] = [];

  for (const day of days) {
    for (let hour = 0; hour < 24; hour++) {
      const isWorkHours =
        hour >= 8 && hour <= 18 && !["Sat", "Sun"].includes(day);
      const base = isWorkHours ? 120 : 40;
      const value = Math.round(base + (rand() - 0.5) * 80);
      points.push({ day, hour, value: Math.max(5, value) });
    }
  }

  return points;
}

function generateTokenUsage(
  _timeRange: TimeRange,
  rand: () => number,
): CategoricalDataPoint[] {
  const models = ["GPT-4", "Claude 3", "Gemini", "Llama 3"];
  return models.map((model) => {
    const promptTokens = Math.floor(10_000 + rand() * 90_000);
    const completionTokens = Math.floor(2_000 + rand() * 30_000);
    return { category: model, value: promptTokens + completionTokens };
  });
}

function generateModelAccuracy(
  timeRange: TimeRange,
  rand: () => number,
): DataPoint[] {
  const count = getPointCount(timeRange);
  const interval = getIntervalMs(timeRange);
  const points: DataPoint[] = [];

  const models = [
    { name: "GPT-4", base: 86 },
    { name: "Claude 3", base: 88 },
    { name: "Gemini", base: 82 },
  ];

  for (let i = 0; i < count; i++) {
    for (const model of models) {
      const value = model.base + (rand() - 0.5) * 8;
      const ts = STABLE_BASE_TIME - (count - i) * interval;
      const label = new Date(ts).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      points.push({
        timestamp: ts,
        value: Math.round(Math.min(100, Math.max(70, value)) * 10) / 10,
        label,
        series: model.name,
      });
    }
  }

  return points;
}

type AnyDataPoint =
  DataPoint | OHLCDataPoint | CategoricalDataPoint | HeatmapDataPoint;

function generateData(
  config: DataSourceConfig,
  timeRange: TimeRange,
  rand: () => number,
): AnyDataPoint[] {
  const { dataProfile, metric } = config;

  switch (dataProfile) {
    case "market-data":
      switch (metric) {
        case "volume-ohlc":
          return generateVolumeOHLC(timeRange, rand);
        case "sector-breakdown":
          return generateSectorBreakdown(rand);
        case "price-action":
        default:
          return generatePriceAction(timeRange, rand);
      }

    case "system-health":
      switch (metric) {
        case "latency-overview":
          return generateLatencyOverview(rand);
        case "service-uptime":
        default:
          return generateServiceUptime(timeRange, rand);
      }

    case "ai-metrics":
      switch (metric) {
        case "model-accuracy":
          return generateModelAccuracy(timeRange, rand);
        case "token-usage":
        default:
          return generateTokenUsage(timeRange, rand);
      }

    default:
      return generateFallbackData(timeRange, rand);
  }
}

function generateFallbackData(
  timeRange: TimeRange,
  rand: () => number,
): DataPoint[] {
  const count = getPointCount(timeRange);
  const interval = getIntervalMs(timeRange);
  const points: DataPoint[] = [];

  for (let i = 0; i < count; i++) {
    const ts = STABLE_BASE_TIME - (count - i) * interval;
    points.push({
      timestamp: ts,
      value:
        Math.round((100 + 20 * Math.sin(i / 5) + (rand() - 0.5) * 10) * 100) /
        100,
      label: new Date(ts).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    });
  }

  return points;
}

export const mockAdapter: DataAdapter = {
  fetch(
    config: DataSourceConfig,
    timeRange: TimeRange,
  ): Promise<AnyDataPoint[]> {
    const rand = createSeededRand(
      config.dataProfile || "default",
      config.metric || "default",
      timeRange,
    );
    const data = generateData(config, timeRange, rand);
    return new Promise((resolve) => setTimeout(() => resolve(data), 50));
  },
};

export interface MetricMeta {
  value: string;
  label: string;
  chartType: ChartType;
}

type ChartType = import("@/types").ChartType;

export const PROFILE_METRICS: Record<string, MetricMeta[]> = {
  "market-data": [
    { value: "price-action", label: "Price Action", chartType: "line" },
    { value: "volume-ohlc", label: "Volume & OHLC", chartType: "candlestick" },
    { value: "sector-breakdown", label: "Sector Breakdown", chartType: "pie" },
  ],
  "system-health": [
    { value: "service-uptime", label: "Service Uptime", chartType: "area" },
    {
      value: "latency-overview",
      label: "Latency Overview",
      chartType: "heatmap",
    },
  ],
  "ai-metrics": [
    { value: "token-usage", label: "Token Usage", chartType: "bar" },
    { value: "model-accuracy", label: "Model Accuracy", chartType: "line" },
  ],
};

export const PROFILE_LABELS: Record<string, string> = {
  "market-data": "Market Data",
  "system-health": "System Health",
  "ai-metrics": "AI Metrics",
};
