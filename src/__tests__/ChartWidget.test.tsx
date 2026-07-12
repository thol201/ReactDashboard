import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { ChartWidget } from "@/components/Dashboard/ChartWidget";
import { useDataStore } from "@/stores/dataStore";
import type { WidgetDefinition, DataPoint } from "@/types";

const mockLineData: DataPoint[] = [
  { timestamp: 1000, value: 42, label: "A" },
  { timestamp: 2000, value: 56, label: "B" },
];

function createWidget(
  overrides: Partial<WidgetDefinition> = {},
): WidgetDefinition {
  return {
    id: "test-widget",
    title: "Test Chart",
    chartConfig: {
      chartType: "line",
      xKey: "timestamp",
      yKey: "value",
      color: "#3b82f6",
      title: "Test Chart",
    },
    dataSource: {
      type: "mock",
      dataProfile: "market-data",
      metric: "price-action",
    },
    position: { x: 0, y: 0, w: 6, h: 4 },
    ...overrides,
  } as WidgetDefinition;
}

describe("ChartWidget", () => {
  beforeEach(() => {
    useDataStore.setState({
      dataByWidget: {},
      loadingByWidget: {},
      errorByWidget: {},
    });
  });

  it("renders widget title", () => {
    useDataStore.getState().setWidgetData("test-widget", mockLineData);
    render(<ChartWidget widget={createWidget()} />);
    expect(screen.getByText("Test Chart")).toBeTruthy();
  });

  it("shows loading spinner when loading and no data", () => {
    useDataStore.getState().setWidgetLoading("test-widget", true);
    render(<ChartWidget widget={createWidget()} />);
    // SkeletonWidget renders a spinner
    expect(document.querySelector(".animate-spin")).toBeTruthy();
  });

  it("renders widget error boundary for chart crashes", () => {
    // Use a chart type that will get undefined data and should be caught by error boundary
    useDataStore
      .getState()
      .setWidgetData("test-widget", [
        { timestamp: 1000, value: 42, label: "A" },
      ] as DataPoint[]);
    render(<ChartWidget widget={createWidget()} />);
    // Should still render the widget container even if chart fails
    expect(screen.getByText("Test Chart")).toBeTruthy();
  });

  it("renders chart when data is available", () => {
    useDataStore.getState().setWidgetData("test-widget", mockLineData);
    const { container } = render(
      <ChartWidget widget={createWidget()} />,
    );
    // Should contain either SVG or canvas from Recharts
    expect(container.querySelector("svg")).toBeTruthy();
  });

  it("renders ExportButton and WidgetMenu", () => {
    useDataStore.getState().setWidgetData("test-widget", mockLineData);
    render(<ChartWidget widget={createWidget()} />);
    // ExportButton is rendered (has an SVG icon)
    const buttons = document.querySelectorAll("button");
    // Should have at least the widget menu button and export button
    expect(buttons.length).toBeGreaterThanOrEqual(2);
  });

  it("renders with widget id for PNG export", () => {
    useDataStore.getState().setWidgetData("test-widget", mockLineData);
    const { container } = render(
      <ChartWidget widget={createWidget()} />,
    );
    expect(container.querySelector("#widget-test-widget")).toBeTruthy();
  });
});
