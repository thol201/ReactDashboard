import { describe, it, expect, beforeEach } from "vitest";
import { useDataStore } from "@/stores/dataStore";
import type { DataPoint, OHLCDataPoint } from "@/types";

const mockDataPoints: DataPoint[] = [
  { timestamp: 1000, value: 42, label: "a" },
  { timestamp: 2000, value: 56, label: "b" },
];

const mockOHLC: OHLCDataPoint[] = [
  { timestamp: 1000, open: 10, high: 12, low: 9, close: 11 },
];

describe("dataStore", () => {
  beforeEach(() => {
    useDataStore.setState({
      dataByWidget: {},
      loadingByWidget: {},
      errorByWidget: {},
    });
  });

  describe("setWidgetData", () => {
    it("stores data and clears loading/error", () => {
      useDataStore.getState().setWidgetLoading("w1", true);
      useDataStore.getState().setWidgetError("w1", "oops");
      useDataStore.getState().setWidgetData("w1", mockDataPoints);

      const state = useDataStore.getState();
      expect(state.dataByWidget["w1"]).toEqual(mockDataPoints);
      expect(state.loadingByWidget["w1"]).toBe(false);
      expect(state.errorByWidget["w1"]).toBeNull();
    });

    it("accepts OHLC data", () => {
      useDataStore.getState().setWidgetData("ohlc-1", mockOHLC);
      expect(useDataStore.getState().dataByWidget["ohlc-1"]).toEqual(mockOHLC);
    });
  });

  describe("setWidgetLoading", () => {
    it("sets loading state", () => {
      useDataStore.getState().setWidgetLoading("w1", true);
      expect(useDataStore.getState().loadingByWidget["w1"]).toBe(true);
    });
  });

  describe("setWidgetError", () => {
    it("sets error and clears loading", () => {
      useDataStore.getState().setWidgetLoading("w1", true);
      useDataStore.getState().setWidgetError("w1", "fetch failed");
      const state = useDataStore.getState();
      expect(state.errorByWidget["w1"]).toBe("fetch failed");
      expect(state.loadingByWidget["w1"]).toBe(false);
    });
  });

  describe("clearWidgetData", () => {
    it("removes widget data entry", () => {
      useDataStore.getState().setWidgetData("w1", mockDataPoints);
      useDataStore.getState().setWidgetData("w2", mockDataPoints);
      useDataStore.getState().clearWidgetData("w1");
      const state = useDataStore.getState();
      expect(state.dataByWidget["w1"]).toBeUndefined();
      expect(state.dataByWidget["w2"]).toBeDefined();
    });
  });
});
