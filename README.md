# DataViz Dashboard

A data visualization dashboard with drag-and-drop widgets, multiple chart types, and mock data profiles.

## Setup

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`.

```bash
npm run build     # production build
npm run test      # run tests
npm run format    # prettier
```

## Charts

Line, bar, pie, area, candlestick, and heatmap charts across three data profiles: market data, system health, and AI metrics. Widgets are draggable and resizable, with per-widget CSV and PNG export.

## Stack

React 18, TypeScript, Recharts, Tailwind CSS, Zustand, react-grid-layout. Tested with Vitest and React Testing Library.
