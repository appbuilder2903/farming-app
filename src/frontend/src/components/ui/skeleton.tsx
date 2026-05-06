import { cn } from "@/lib/utils";

interface SkeletonProps extends React.ComponentProps<"div"> {
  variant?: "default" | "text" | "circular" | "rectangular";
  width?: string | number;
  height?: string | number;
  lines?: number;
}

function Skeleton({ className, variant = "default", width, height, lines = 1, ...props }: SkeletonProps) {
  const variantClasses = {
    default: "rounded-md",
    text: "rounded",
    circular: "rounded-full",
    rectangular: "rounded-none"
  };

  const style: React.CSSProperties = { ...props.style };
  if (width) style.width = typeof width === 'number' ? `${width}px` : width;
  if (height) style.height = typeof height === 'number' ? `${height}px` : height;

  if (variant === "text" && lines > 1) {
    return (
      <div className={cn("space-y-2", className)} {...props}>
        {Array.from({ length: lines }, (_, i) => (
          <div
            key={i}
            className={cn(
              "h-4 bg-accent animate-pulse rounded",
              i === lines - 1 && "w-3/4" // Last line shorter
            )}
            style={i === 0 ? style : undefined}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      data-slot="skeleton"
      className={cn("bg-accent animate-pulse", variantClasses[variant], className)}
      style={style}
      {...props}
    />
  );
}

// Loading card skeleton
export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="card-elevated p-6 space-y-4">
      <div className="flex items-center gap-3">
        <Skeleton variant="circular" width={40} height={40} />
        <div className="flex-1 space-y-2">
          <Skeleton width="60%" height={20} />
          <Skeleton width="40%" height={16} />
        </div>
      </div>
      <Skeleton lines={lines} />
    </div>
  );
}

// Loading table skeleton
export function TableSkeleton({ rows = 5, columns = 3 }: { rows?: number; columns?: number }) {
  return (
    <div className="card-elevated overflow-hidden">
      <div className="w-full">
        {/* Header */}
        <div className="bg-muted/50 border-b border-border p-4">
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
            {Array.from({ length: columns }, (_, i) => (
              <Skeleton key={i} height={16} />
            ))}
          </div>
        </div>
        
        {/* Rows */}
        <div className="divide-y divide-border">
          {Array.from({ length: rows }, (_, rowIndex) => (
            <div key={rowIndex} className="p-4">
              <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
                {Array.from({ length: columns }, (_, colIndex) => (
                  <Skeleton key={colIndex} height={16} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Loading list skeleton
export function ListSkeleton({ items = 5 }: { items?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: items }, (_, i) => (
        <div key={i} className="card-elevated p-4">
          <div className="flex items-center gap-3">
            <Skeleton variant="circular" width={32} height={32} />
            <div className="flex-1 space-y-2">
              <Skeleton width="80%" height={16} />
              <Skeleton width="60%" height={14} />
            </div>
            <Skeleton width={24} height={24} />
          </div>
        </div>
      ))}
    </div>
  );
}

// Loading dashboard skeleton
export function DashboardSkeleton() {
  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="gradient-subtle rounded-2xl p-6 border border-border">
        <Skeleton width="40%" height={32} className="mb-2" />
        <Skeleton width="60%" height={20} />
      </div>

      {/* Feature grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="card-elevated p-6 text-center">
            <Skeleton variant="circular" width={48} height={48} className="mx-auto mb-3" />
            <Skeleton width="80%" height={16} className="mx-auto" />
          </div>
        ))}
      </div>

      {/* Weather widget */}
      <CardSkeleton lines={4} />

      {/* Price table */}
      <TableSkeleton rows={5} columns={3} />
    </div>
  );
}

// Loading page skeleton
export function PageSkeleton({ showHeader = true }: { showHeader?: boolean }) {
  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-4xl mx-auto">
      {showHeader && (
        <div className="gradient-subtle rounded-2xl p-6 border border-border">
          <Skeleton width="50%" height={32} className="mb-2" />
          <Skeleton width="70%" height={20} />
        </div>
      )}
      
      <div className="space-y-4">
        {Array.from({ length: 3 }, (_, i) => (
          <CardSkeleton key={i} lines={4} />
        ))}
      </div>
    </div>
  );
}

export { Skeleton };
