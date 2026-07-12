import type {
  WidgetDefinition,
  DataPoint,
  OHLCDataPoint,
  CategoricalDataPoint,
  HeatmapDataPoint,
} from "@/types";
import { useState, useMemo, memo, useCallback } from "react";
import { useDataFeed } from "@/hooks/useDataFeed";
import { useDataStore } from "@/stores/dataStore";
import { useDashboardStore } from "@/stores/dashboardStore";
import { LineChart } from "@/components/Charts/LineChart";
import { BarChart } from "@/components/Charts/BarChart";
import { PieChart } from "@/components/Charts/PieChart";
import { AreaChart } from "@/components/Charts/AreaChart";
import { CandlestickChart } from "@/components/Charts/CandlestickChart";
import { HeatmapChart } from "@/components/Charts/HeatmapChart";
import { WidgetMenu } from "./WidgetMenu";
import { ExportButton } from "@/components/Controls/ExportButton";
import { WidgetErrorBoundary } from "@/components/Widgets/WidgetErrorBoundary";
import { SkeletonWidget } from "@/components/Widgets/SkeletonWidget";
import { AddWidgetModal } from "@/components/Widgets/AddWidgetModal";

interface ChartWidgetProps {
  widget: WidgetDefinition;
}

export const ChartWidget = memo(function ChartWidget({ widget }: ChartWidgetProps) {
  const { refresh } = useDataFeed(widget.id, widget.dataSource);
  const data = useDataStore((s) => s.dataByWidget[widget.id]) || [];
  const isLoading = useDataStore((s) => s.loadingByWidget[widget.id]) || false;
  const error = useDataStore((s) => s.errorByWidget[widget.id]) || null;
  const removeWidget = useDashboardStore((s) => s.removeWidget);
  const [showConfig, setShowConfig] = useState(false);

  const handleRemove = useCallback(() => removeWidget(widget.id), [removeWidget, widget.id]);

  const chartContent = useMemo(() => {
    if (isLoading && data.length === 0) {
      return <SkeletonWidget />;
    }

    if (error) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-2 p-4">
          <svg
            className="h-8 w-8 text-red-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
            />
          </svg>
          <p className="text-sm text-red-500">{error}</p>
          <button
            onClick={refresh}
            className="rounded-lg bg-primary-500 px-3 py-1 text-xs font-medium text-white hover:bg-primary-600 transition-colors"
          >
            Retry
          </button>
        </div>
      );
    }

    const color = widget.chartConfig.color;

    switch (widget.chartConfig.chartType) {
      case "line":
        return <LineChart data={data as DataPoint[]} color={color} />;
      case "bar":
        return <BarChart data={data as CategoricalDataPoint[]} color={color} />;
      case "pie":
        return <PieChart data={data as CategoricalDataPoint[]} color={color} />;
      case "area":
        return <AreaChart data={data as DataPoint[]} color={color} />;
      case "candlestick":
        return (
          <CandlestickChart data={data as OHLCDataPoint[]} color={color} />
        );
      case "heatmap":
        return <HeatmapChart data={data as HeatmapDataPoint[]} color={color} />;
      default:
        return <LineChart data={data as DataPoint[]} color={color} />;
    }
  }, [isLoading, error, data, widget.chartConfig, refresh]);

  return (
    <div id={`widget-${widget.id}`} className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 px-4 py-2">
        <div className="drag-handle flex items-center gap-2 min-w-0 flex-1 cursor-grab active:cursor-grabbing select-none group">
          <svg
            className="h-3.5 w-3.5 shrink-0 text-gray-300 dark:text-gray-600 group-hover:text-gray-400 dark:group-hover:text-gray-500 transition-colors"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M8 6a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm8 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm-8 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm8 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm-8 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm8 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4z" />
          </svg>
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
            {widget.title}
          </h3>
        </div>
        <div className="flex items-center gap-1 shrink-0 ml-2">
          <ExportButton widgetId={widget.id} widgetTitle={widget.title} />
          <WidgetMenu
            widgetId={widget.id}
            onRemove={handleRemove}
            onConfigure={() => setShowConfig(true)}
          />
        </div>
      </div>
      <div className="flex-1 p-2 overflow-hidden min-h-0">
        <WidgetErrorBoundary widgetTitle={widget.title}>
          {chartContent}
        </WidgetErrorBoundary>
      </div>

      <AddWidgetModal
        isOpen={showConfig}
        onClose={() => setShowConfig(false)}
        existingWidget={widget}
      />
    </div>
  );
});
