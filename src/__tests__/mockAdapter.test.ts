import { describe, it, expect } from "vitest";
import { mockAdapter, PROFILE_METRICS } from "@/services/adapters/mockAdapter";
import type {
  DataSourceConfig,
  DataPoint,
  OHLCDataPoint,
  CategoricalDataPoint,
  HeatmapDataPoint,
} from "@/types";

function makeConfig(dataProfile: string, metric: string): DataSourceConfig {
  return { type: "mock", dataProfile, metric } as DataSourceConfig;
}

describe("mockAdapter", () => {
  describe("Market Data profile", () => {
    it("generates price-action data with series field", async () => {
      const data = await mockAdapter.fetch(
        makeConfig("market-data", "price-action"),
        "1H",
      );
      expect(data.length).toBeGreaterThan(0);
      const points = data as DataPoint[];
      expect(points.some((p) => p.series === "AAPL")).toBe(true);
      expect(points.some((p) => p.series === "MSFT")).toBe(true);
    });

    it("generates volume-ohlc data with OHLC structure", async () => {
      const data = await mockAdapter.fetch(
        makeConfig("market-data", "volume-ohlc"),
        "1D",
      );
      expect(data.length).toBeGreaterThan(0);
      const point = data[0] as OHLCDataPoint;
      expect(point.open).toBeDefined();
      expect(point.high).toBeDefined();
      expect(point.low).toBeDefined();
      expect(point.close).toBeDefined();
      expect(point.volume).toBeDefined();
      expect(point.high).toBeGreaterThanOrEqual(point.low);
    });

    it("generates sector-breakdown as categorical data", async () => {
      const data = await mockAdapter.fetch(
        makeConfig("market-data", "sector-breakdown"),
        "ALL",
      );
      expect(data.length).toBeGreaterThan(0);
      const point = data[0] as CategoricalDataPoint;
      expect(point.category).toBeDefined();
      expect(typeof point.value).toBe("number");
    });
  });

  describe("System Health profile", () => {
    it("generates service-uptime with series field", async () => {
      const data = await mockAdapter.fetch(
        makeConfig("system-health", "service-uptime"),
        "1H",
      );
      expect(data.length).toBeGreaterThan(0);
      const points = data as DataPoint[];
      const series = [...new Set(points.map((p) => p.series))];
      expect(series).toContain("API Gateway");
      expect(series).toContain("Database");
      expect(series).toContain("Cache");
    });

    it("generates latency-overview as heatmap data", async () => {
      const data = await mockAdapter.fetch(
        makeConfig("system-health", "latency-overview"),
        "ALL",
      );
      expect(data.length).toBe(24 * 7); // 24 hours × 7 days
      const point = data[0] as HeatmapDataPoint;
      expect(point.day).toBeDefined();
      expect(typeof point.hour).toBe("number");
      expect(typeof point.value).toBe("number");
    });
  });

  describe("AI Metrics profile", () => {
    it("generates token-usage as categorical data", async () => {
      const data = await mockAdapter.fetch(
        makeConfig("ai-metrics", "token-usage"),
        "ALL",
      );
      expect(data.length).toBeGreaterThan(0);
      const point = data[0] as CategoricalDataPoint;
      expect(point.category).toBeDefined();
      expect(typeof point.value).toBe("number");
    });

    it("generates model-accuracy with series field", async () => {
      const data = await mockAdapter.fetch(
        makeConfig("ai-metrics", "model-accuracy"),
        "1H",
      );
      expect(data.length).toBeGreaterThan(0);
      const points = data as DataPoint[];
      const series = [...new Set(points.map((p) => p.series))];
      expect(series.length).toBeGreaterThan(0);
    });
  });

  describe("Time range handling", () => {
    it("returns fewer points for 1M than 1D", async () => {
      const short = await mockAdapter.fetch(
        makeConfig("market-data", "price-action"),
        "1M",
      );
      const long = await mockAdapter.fetch(
        makeConfig("market-data", "price-action"),
        "1D",
      );
      expect(short.length).toBeLessThan(long.length);
    });
  });

  describe("PROFILE_METRICS metadata", () => {
    it("has entries for all three profiles", () => {
      expect(PROFILE_METRICS["market-data"]).toBeDefined();
      expect(PROFILE_METRICS["system-health"]).toBeDefined();
      expect(PROFILE_METRICS["ai-metrics"]).toBeDefined();
    });

    it("each metric has value, label, and chartType", () => {
      for (const profile of Object.values(PROFILE_METRICS)) {
        for (const metric of profile) {
          expect(metric.value).toBeTruthy();
          expect(metric.label).toBeTruthy();
          expect(metric.chartType).toBeTruthy();
        }
      }
    });
  });
});
