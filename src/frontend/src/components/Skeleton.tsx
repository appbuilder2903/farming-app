import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
}

export function Skeleton({ className, style }: SkeletonProps) {
  return (
    <div
      className={cn("skeleton", className)}
      style={style}
      aria-hidden="true"
    />
  );
}

export function CardSkeleton() {
  return (
    <div
      className="card-elevated p-5 space-y-3"
      aria-busy="true"
      aria-label="Loading card"
    >
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
      <div className="flex gap-2 pt-2">
        <Skeleton className="h-8 w-20 rounded-md" />
        <Skeleton className="h-8 w-16 rounded-md" />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ cols = 4 }: { cols?: number }) {
  const cells = Array.from({ length: cols }, (_, i): number => i);
  return (
    <tr aria-busy="true">
      {cells.map((i) => (
        <td key={`tcell-${i}`} className="px-4 py-3">
          <Skeleton className="h-4 w-full" />
        </td>
      ))}
    </tr>
  );
}

export function ChartSkeleton() {
  const bars: Array<{ h: number; id: string }> = [
    { h: 60, id: "a" },
    { h: 80, id: "b" },
    { h: 45, id: "c" },
    { h: 90, id: "d" },
    { h: 70, id: "e" },
    { h: 55, id: "f" },
    { h: 85, id: "g" },
    { h: 65, id: "h" },
    { h: 75, id: "i" },
    { h: 50, id: "j" },
  ];
  return (
    <div
      className="card-elevated p-5"
      aria-busy="true"
      aria-label="Loading chart"
    >
      <Skeleton className="h-5 w-1/3 mb-4" />
      <div className="flex items-end gap-2 h-36">
        {bars.map(({ h, id }) => (
          <Skeleton
            key={`bar-${id}`}
            className="flex-1 rounded-sm"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="card-elevated p-5" aria-busy="true">
      <div className="flex justify-between items-start">
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-3 w-32" />
        </div>
        <Skeleton className="h-10 w-10 rounded-full" />
      </div>
    </div>
  );
}

export function NewsCardSkeleton() {
  return (
    <div className="card-elevated p-4 space-y-2" aria-busy="true">
      <div className="flex gap-2 items-center">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-3 w-20" />
      </div>
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-4/6" />
    </div>
  );
}
