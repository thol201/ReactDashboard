import { create } from "zustand";
import type {
  DataPoint,
  OHLCDataPoint,
  CategoricalDataPoint,
  HeatmapDataPoint,
} from "@/types";

export type WidgetData = (
  DataPoint | OHLCDataPoint | CategoricalDataPoint | HeatmapDataPoint
)[];

type DataRecord = Record<string, WidgetData>;

interface DataState {
  dataByWidget: DataRecord;
  loadingByWidget: Record<string, boolean>;
  errorByWidget: Record<string, string | null>;

  setWidgetData: (widgetId: string, data: WidgetData) => void;
  setWidgetLoading: (widgetId: string, loading: boolean) => void;
  setWidgetError: (widgetId: string, error: string | null) => void;
  clearWidgetData: (widgetId: string) => void;
}

export const useDataStore = create<DataState>((set) => ({
  dataByWidget: {},
  loadingByWidget: {},
  errorByWidget: {},

  setWidgetData: (widgetId, data) =>
    set((state) => ({
      dataByWidget: { ...state.dataByWidget, [widgetId]: data },
      loadingByWidget: { ...state.loadingByWidget, [widgetId]: false },
      errorByWidget: { ...state.errorByWidget, [widgetId]: null },
    })),

  setWidgetLoading: (widgetId, loading) =>
    set((state) => ({
      loadingByWidget: { ...state.loadingByWidget, [widgetId]: loading },
    })),

  setWidgetError: (widgetId, error) =>
    set((state) => ({
      errorByWidget: { ...state.errorByWidget, [widgetId]: error },
      loadingByWidget: { ...state.loadingByWidget, [widgetId]: false },
    })),

  clearWidgetData: (widgetId) =>
    set((state) => ({
      dataByWidget: Object.fromEntries(
        Object.entries(state.dataByWidget).filter(([key]) => key !== widgetId),
      ),
    })),
}));
