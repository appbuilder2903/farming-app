import { type UserRole, useAppStore } from "@/lib/store";
import { useInternetIdentity } from "@/lib/auth";
import { Navigate } from "@tanstack/react-router";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
  fallback?: string;
}

export function ProtectedRoute({
  children,
  requiredRole,
  fallback = "/",
}: ProtectedRouteProps) {
  const { loginStatus } = useInternetIdentity();
  const { isAuthenticated, role } = useAppStore();

  // Wait for II provider to initialize before making any auth decision
  if (loginStatus === "initializing") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
          <p className="text-sm text-muted-foreground font-body">Loading…</p>
        </div>
      </div>
    );
  }

  // Not logged in — rely on II loginStatus as truth, fall back to persisted store
  if (loginStatus !== "success" && !isAuthenticated) {
    return <Navigate to={fallback} />;
  }

  // Role check
  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/dashboard" />;
  }

  return <>{children}</>;
}
