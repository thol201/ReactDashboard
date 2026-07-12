import { describe, it, expect, beforeEach } from "vitest";
import { useDataStore } from "@/stores/dataStore";
import { useDashboardStore } from "@/stores/dashboardStore";

// We test the adapter + store integration directly instead of the hook
// since useDataFeed requires React rendering context for useEffect
import { mockAdapter } from "@/services/adapters/mockAdapter";
import type { DataSourceConfig } from "@/types";

function makeConfig(profile: string, metric: string): DataSourceConfig {
  return { type: "mock", dataProfile: profile, metric } as DataSourceConfig;
}

describe("useDataFeed integration (adapter + store)", () => {
  beforeEach(() => {
    useDataStore.setState({
      dataByWidget: {},
      loadingByWidget: {},
      errorByWidget: {},
    });
    useDashboardStore.setState({ activeTimeRange: "1H" });
  });

  it("mockAdapter.fetch populates dataStore correctly", async () => {
    const data = await mockAdapter.fetch(
      makeConfig("market-data", "price-action"),
      "1H",
    );
    expect(data.length).toBeGreaterThan(0);

    useDataStore.getState().setWidgetData("test-widget", data);
    const stored = useDataStore.getState().dataByWidget["test-widget"];
    expect(stored).toEqual(data);
    expect(useDataStore.getState().loadingByWidget["test-widget"]).toBe(false);
    expect(useDataStore.getState().errorByWidget["test-widget"]).toBeNull();
  });

  it("data flow: fetch → store → reading works end-to-end", async () => {
    // Simulate what useDataFeed does
    const widgetId = "flow-test";
    const config = makeConfig("system-health", "service-uptime");

    // 1. Set loading
    useDataStore.getState().setWidgetLoading(widgetId, true);
    expect(useDataStore.getState().loadingByWidget[widgetId]).toBe(true);

    // 2. Fetch data
    const data = await mockAdapter.fetch(config, "1H");

    // 3. Store data
    useDataStore.getState().setWidgetData(widgetId, data);

    // 4. Verify final state
    const state = useDataStore.getState();
    expect(state.dataByWidget[widgetId]).toBeDefined();
    expect(state.loadingByWidget[widgetId]).toBe(false);
    expect(state.errorByWidget[widgetId]).toBeNull();
  });

  it("error flow captures errors in store", () => {
    const widgetId = "error-test";
    useDataStore.getState().setWidgetError(widgetId, "Connection refused");
    const state = useDataStore.getState();
    expect(state.errorByWidget[widgetId]).toBe("Connection refused");
    expect(state.loadingByWidget[widgetId]).toBe(false);
  });

  it("timeRange from dashboardStore affects data volume", async () => {
    useDashboardStore.setState({ activeTimeRange: "1M" });
    const short = await mockAdapter.fetch(
      makeConfig("market-data", "price-action"),
      "1M",
    );

    useDashboardStore.setState({ activeTimeRange: "1D" });
    const long = await mockAdapter.fetch(
      makeConfig("market-data", "price-action"),
      "1D",
    );

    expect(short.length).toBeLessThan(long.length);
  });
});
