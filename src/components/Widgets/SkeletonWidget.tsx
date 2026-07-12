export function SkeletonWidget() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 px-4 py-2">
        <div className="h-4 w-24 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        <div className="h-4 w-6 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
      </div>
      <div className="flex flex-1 items-center justify-center p-2">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      </div>
    </div>
  );
}
