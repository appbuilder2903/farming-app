import { useAppStore } from "@/lib/store";
import { motion } from "motion/react";

interface TextOnlyWrapperProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function TextOnlyWrapper({ children, fallback }: TextOnlyWrapperProps) {
  const textOnlyMode = useAppStore((s) => s.textOnlyMode);

  if (!textOnlyMode) {
    return <>{children}</>;
  }

  // In text-only mode, render simplified version or fallback
  if (fallback) {
    return <>{fallback}</>;
  }

  // Default text-only rendering
  return (
    <div className="text-only-mode">
      {children}
    </div>
  );
}

// Hook to check if we should show simplified UI
export function useTextOnlyMode() {
  const textOnlyMode = useAppStore((s) => s.textOnlyMode);
  const dataSavingMode = useAppStore((s) => s.dataSavingMode);
  const networkStatus = useAppStore((s) => s.networkStatus);

  // Auto-enable text-only mode for very slow connections
  const shouldUseTextOnly = textOnlyMode || 
    (dataSavingMode && networkStatus.effectiveType === 'slow-2g') ||
    networkStatus.effectiveType === 'slow-2g';

  return shouldUseTextOnly;
}

// Simplified card component for text-only mode
export function SimpleCard({ title, content, action }: { 
  title: string; 
  content: string; 
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="border border-border rounded-lg p-4 space-y-2">
      <h3 className="font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground">{content}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="text-primary text-sm underline hover:no-underline"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

// Simplified button for text-only mode
export function SimpleButton({ 
  onClick, 
  children, 
  variant = "primary" 
}: { 
  onClick: () => void; 
  children: React.ReactNode; 
  variant?: "primary" | "secondary";
}) {
  const baseClasses = "px-4 py-3 rounded-lg font-medium text-sm transition-colors";
  const variantClasses = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    secondary: "bg-muted text-muted-foreground hover:bg-muted/80"
  };

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${variantClasses[variant]}`}
    >
      {children}
    </button>
  );
}

// Text-only mode indicator
export function TextOnlyIndicator() {
  const textOnlyMode = useAppStore((s) => s.textOnlyMode);
  
  if (!textOnlyMode) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-blue-500 text-white px-4 py-2 text-sm font-medium text-center"
    >
      📖 Text-only mode enabled for faster loading
    </motion.div>
  );
}
