import { DashboardGrid } from "@/components/Dashboard/DashboardGrid";

export function DashboardPage() {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Dashboard
        </h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Real-time data visualization. Drag and resize widgets to customize
          your view.
        </p>
      </div>
      <DashboardGrid />
    </div>
  );
}
