import { TimeRangeSelector } from "@/components/Controls/TimeRangeSelector";
import { ThemeToggle } from "@/components/Controls/ThemeToggle";

export function Header() {
  return (
    <header className="flex h-14 items-center justify-between border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-6">
      <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        Analytics Dashboard
      </h1>
      <div className="flex items-center gap-3">
        <TimeRangeSelector />
        <ThemeToggle />
      </div>
    </header>
  );
}
