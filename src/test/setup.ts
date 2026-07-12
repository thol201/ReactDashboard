import "@testing-library/jest-dom";

// Polyfill ResizeObserver for jsdom (used by Recharts ResponsiveContainer
// and custom SVG chart components)
class ResizeObserverMock {
  private callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }

  observe(target: Element) {
    // Fire immediately with the target's current dimensions so components
    // that gate on non-zero dimensions (CandlestickChart, HeatmapChart)
    // render their SVG content in tests.
    const rect = target.getBoundingClientRect();
    const contentRect: DOMRectReadOnly = {
      width: rect.width || 800,
      height: rect.height || 400,
      x: rect.x || 0,
      y: rect.y || 0,
      top: 0,
      right: rect.width || 800,
      bottom: rect.height || 400,
      left: 0,
      toJSON() { return this; },
    } as DOMRectReadOnly;

    // ResizeObserverEntry is complex — minimal cast to satisfy the types
    const entry = {
      contentRect,
      target,
      borderBoxSize: [],
      contentBoxSize: [],
      devicePixelContentBoxSize: [],
    } as unknown as ResizeObserverEntry;

    this.callback([entry], this as unknown as ResizeObserver);
  }

  unobserve() {}
  disconnect() {}
}

(globalThis as typeof globalThis & { ResizeObserver: typeof ResizeObserver }).ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;
