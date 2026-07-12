import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { CandlestickChart } from "@/components/Charts/CandlestickChart";
import type { OHLCDataPoint } from "@/types";

const mockData: OHLCDataPoint[] = [
  {
    timestamp: 1000,
    open: 100,
    high: 110,
    low: 95,
    close: 105,
    volume: 500000,
  },
  {
    timestamp: 2000,
    open: 105,
    high: 115,
    low: 100,
    close: 98,
    volume: 750000,
  },
  { timestamp: 3000, open: 98, high: 102, low: 90, close: 101, volume: 600000 },
  {
    timestamp: 4000,
    open: 101,
    high: 108,
    low: 99,
    close: 107,
    volume: 800000,
  },
  {
    timestamp: 5000,
    open: 107,
    high: 112,
    low: 104,
    close: 110,
    volume: 400000,
  },
];

describe("CandlestickChart", () => {
  it("renders without crashing with valid data", () => {
    const { container } = render(<CandlestickChart data={mockData} />);
    expect(container.querySelector("svg")).toBeTruthy();
  });

  it("renders green and red candles", () => {
    const { container } = render(<CandlestickChart data={mockData} />);
    const rects = container.querySelectorAll("rect");
    // Should have both green (#22c55e) and red (#ef4444) fills
    const fills = Array.from(rects).map((r) => r.getAttribute("fill"));
    expect(fills.some((f) => f === "#22c55e")).toBe(true);
    expect(fills.some((f) => f === "#ef4444")).toBe(true);
  });

  it("shows empty state for no data", () => {
    const { getByText } = render(<CandlestickChart data={[]} />);
    expect(getByText("No data available")).toBeTruthy();
  });

  it("renders volume bars when volume is present", () => {
    const { container } = render(<CandlestickChart data={mockData} />);
    // Volume bars are rendered with opacity=0.5
    const volumeRects = Array.from(container.querySelectorAll("rect")).filter(
      (r) => r.getAttribute("opacity") === "0.5",
    );
    expect(volumeRects.length).toBeGreaterThan(0);
  });
});
