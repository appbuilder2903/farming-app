import { type Toast, useAppStore } from "@/lib/store";
import { AlertCircle, AlertTriangle, CheckCircle, Info, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const ICONS = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

const COLORS = {
  success: "border-l-4 border-primary bg-card text-foreground",
  error: "border-l-4 border-destructive bg-card text-foreground",
  info: "border-l-4 border-accent bg-card text-foreground",
  warning: "border-l-4 border-secondary bg-card text-foreground",
};

const ICON_COLORS = {
  success: "text-primary",
  error: "text-destructive",
  info: "text-accent",
  warning: "text-secondary",
};

function ToastItem({ toast }: { toast: Toast }) {
  const removeToast = useAppStore((s) => s.removeToast);
  const Icon = ICONS[toast.type];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 60, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, scale: 0.9 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      data-ocid={`toast.${toast.type}`}
      className={`flex items-start gap-3 p-4 rounded-lg shadow-elevated min-w-[280px] max-w-[380px] ${COLORS[toast.type]}`}
    >
      <Icon
        size={20}
        className={`flex-shrink-0 mt-0.5 ${ICON_COLORS[toast.type]}`}
      />
      <div className="flex-1 min-w-0">
        <p className="font-display font-semibold text-sm leading-tight">
          {toast.title}
        </p>
        {toast.message && (
          <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
            {toast.message}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => removeToast(toast.id)}
        data-ocid="toast.close_button"
        className="flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>
    </motion.div>
  );
}

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
      aria-label="Notifications"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastItem toast={toast} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
