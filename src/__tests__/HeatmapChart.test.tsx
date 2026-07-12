import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { HeatmapChart } from "@/components/Charts/HeatmapChart";
import type { HeatmapDataPoint } from "@/types";

function generateMockHeatmap(): HeatmapDataPoint[] {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const points: HeatmapDataPoint[] = [];
  for (const day of days) {
    for (let hour = 0; hour < 24; hour++) {
      points.push({ day, hour, value: Math.floor(Math.random() * 200) + 5 });
    }
  }
  return points;
}

describe("HeatmapChart", () => {
  const mockData = generateMockHeatmap();

  it("renders without crashing with valid data", () => {
    const { container } = render(<HeatmapChart data={mockData} />);
    expect(container.querySelector("svg")).toBeTruthy();
  });

  it("renders 168 cells (7 days × 24 hours)", () => {
    const { container } = render(<HeatmapChart data={mockData} />);
    // Each cell is a rect with rx=2
    const cells = container.querySelectorAll('rect[rx="2"]');
    expect(cells.length).toBe(168);
  });

  it("renders day labels", () => {
    const { getByText } = render(<HeatmapChart data={mockData} />);
    expect(getByText("Mon")).toBeTruthy();
    expect(getByText("Fri")).toBeTruthy();
  });

  it("shows empty state for no data", () => {
    const { getByText } = render(<HeatmapChart data={[]} />);
    expect(getByText("No data available")).toBeTruthy();
  });
});
