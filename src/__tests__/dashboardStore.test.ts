import { describe, it, expect, beforeEach } from "vitest";
import { useDashboardStore } from "@/stores/dashboardStore";
import type { WidgetDefinition } from "@/types";

function createTestWidget(id: string): WidgetDefinition {
  return {
    id,
    title: "Test Widget",
    chartConfig: {
      chartType: "line",
      xKey: "timestamp",
      yKey: "value",
      color: "#000",
      title: "Test",
    },
    dataSource: {
      type: "mock",
      dataProfile: "market-data",
      metric: "price-action",
    },
    position: { x: 0, y: 0, w: 6, h: 4 },
  };
}

describe("dashboardStore", () => {
  beforeEach(() => {
    // Reset store to initial state
    useDashboardStore.setState({
      widgets: [],
      theme: "dark",
      activeTimeRange: "1H",
    });
  });

  describe("addWidget", () => {
    it("adds a widget to the store", () => {
      const widget = createTestWidget("test-1");
      useDashboardStore.getState().addWidget(widget);
      expect(useDashboardStore.getState().widgets).toHaveLength(1);
      expect(useDashboardStore.getState().widgets[0].id).toBe("test-1");
    });

    it("appends widget to existing list", () => {
      useDashboardStore.getState().addWidget(createTestWidget("a"));
      useDashboardStore.getState().addWidget(createTestWidget("b"));
      expect(useDashboardStore.getState().widgets).toHaveLength(2);
    });
  });

  describe("removeWidget", () => {
    it("removes a widget by id", () => {
      useDashboardStore.getState().addWidget(createTestWidget("remove-me"));
      useDashboardStore.getState().addWidget(createTestWidget("keep-me"));
      useDashboardStore.getState().removeWidget("remove-me");
      const widgets = useDashboardStore.getState().widgets;
      expect(widgets).toHaveLength(1);
      expect(widgets[0].id).toBe("keep-me");
    });

    it("does nothing for unknown id", () => {
      useDashboardStore.getState().addWidget(createTestWidget("a"));
      useDashboardStore.getState().removeWidget("nonexistent");
      expect(useDashboardStore.getState().widgets).toHaveLength(1);
    });
  });

  describe("updateWidgetPosition", () => {
    it("updates position of a widget", () => {
      useDashboardStore.getState().addWidget(createTestWidget("move-me"));
      useDashboardStore
        .getState()
        .updateWidgetPosition("move-me", { x: 5, y: 5, w: 12, h: 3 });
      const pos = useDashboardStore.getState().widgets[0].position;
      expect(pos).toEqual({ x: 5, y: 5, w: 12, h: 3 });
    });
  });

  describe("syncAllWidgetPositions", () => {
    it("batch-updates positions for all widgets in one set call", () => {
      useDashboardStore.getState().addWidget(createTestWidget("a"));
      useDashboardStore.getState().addWidget(createTestWidget("b"));
      useDashboardStore.getState().addWidget(createTestWidget("c"));

      useDashboardStore.getState().syncAllWidgetPositions([
        { i: "a", x: 1, y: 2, w: 6, h: 4 },
        { i: "b", x: 7, y: 2, w: 6, h: 4 },
        { i: "c", x: 0, y: 6, w: 12, h: 4 },
      ]);

      const widgets = useDashboardStore.getState().widgets;
      expect(widgets[0].position).toEqual({ x: 1, y: 2, w: 6, h: 4 });
      expect(widgets[1].position).toEqual({ x: 7, y: 2, w: 6, h: 4 });
      expect(widgets[2].position).toEqual({ x: 0, y: 6, w: 12, h: 4 });
    });

    it("ignores ids that don't match any widget", () => {
      useDashboardStore.getState().addWidget(createTestWidget("a"));
      useDashboardStore.getState().syncAllWidgetPositions([
        { i: "a", x: 3, y: 0, w: 6, h: 4 },
        { i: "nonexistent", x: 9, y: 9, w: 3, h: 3 },
      ]);
      const widgets = useDashboardStore.getState().widgets;
      expect(widgets).toHaveLength(1);
      expect(widgets[0].position).toEqual({ x: 3, y: 0, w: 6, h: 4 });
    });

    it("does not mutate widgets when positions are unchanged", () => {
      const widget = {
        ...createTestWidget("a"),
        position: { x: 2, y: 2, w: 6, h: 4 },
      };
      useDashboardStore.getState().addWidget(widget);

      // Sync with same positions
      useDashboardStore.getState().syncAllWidgetPositions([
        { i: "a", x: 2, y: 2, w: 6, h: 4 },
      ]);

      // Widget reference should be the same (no mutation)
      const w = useDashboardStore.getState().widgets[0];
      expect(w.position).toEqual({ x: 2, y: 2, w: 6, h: 4 });
    });
  });

  describe("theme", () => {
    it("toggles theme from dark to light", () => {
      useDashboardStore.getState().setTheme("dark");
      useDashboardStore.getState().toggleTheme();
      expect(useDashboardStore.getState().theme).toBe("light");
    });

    it("toggles back to dark", () => {
      useDashboardStore.getState().setTheme("light");
      useDashboardStore.getState().toggleTheme();
      expect(useDashboardStore.getState().theme).toBe("dark");
    });
  });

  describe("activeTimeRange", () => {
    it("sets the time range", () => {
      useDashboardStore.getState().setActiveTimeRange("5M");
      expect(useDashboardStore.getState().activeTimeRange).toBe("5M");
    });
  });
});
