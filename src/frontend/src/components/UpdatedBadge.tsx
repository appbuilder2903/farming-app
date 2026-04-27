type UpdatedBadgeProps = {
  lastUpdated?: string | null;
  isLoading?: boolean;
  className?: string;
};

function formatUpdatedDate(lastUpdated?: string | null): string {
  if (!lastUpdated) {
    return new Date("2026-04-24").toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  const parsed = new Date(lastUpdated);
  if (Number.isNaN(parsed.getTime())) return "Unknown";

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function UpdatedBadge({
  lastUpdated,
  isLoading = false,
  className = "",
}: UpdatedBadgeProps) {
  const label = isLoading ? "Updating..." : `Updated: ${formatUpdatedDate(lastUpdated)}`;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-lg bg-green-100 px-3 py-1 text-sm font-medium text-green-800 dark:bg-green-900/30 dark:text-green-400 ${className}`.trim()}
    >
      <span className="inline-block h-2 w-2 rounded-full bg-green-600 dark:bg-green-400" />
      {label}
    </div>
  );
}
