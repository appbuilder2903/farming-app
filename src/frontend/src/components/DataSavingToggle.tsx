import { useAppStore } from "@/lib/store";
import { Database, Wifi } from "lucide-react";

export function DataSavingToggle() {
  const dataSavingMode = useAppStore((s) => s.dataSavingMode);
  const textOnlyMode = useAppStore((s) => s.textOnlyMode);
  const setDataSavingMode = useAppStore((s) => s.setDataSavingMode);
  const setTextOnlyMode = useAppStore((s) => s.setTextOnlyMode);

  return (
    <div className="relative group">
      <button
        type="button"
        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-sm font-medium
          ${dataSavingMode || textOnlyMode 
            ? "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200" 
            : "hover:bg-muted text-muted-foreground hover:text-foreground"
          }`}
        aria-label="Data saving options"
      >
        <Database size={16} />
        <span className="hidden sm:inline">Data Saver</span>
      </button>
      
      {/* Dropdown */}
      <div className="absolute right-0 top-full mt-1 w-56 bg-background border border-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
        <div className="p-3 space-y-2">
          <div className="text-xs font-medium text-muted-foreground mb-2">Data Saving Options</div>
          
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={dataSavingMode}
              onChange={(e) => setDataSavingMode(e.target.checked)}
              className="rounded"
            />
            <span className="text-sm">Reduce image quality</span>
          </label>
          
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={textOnlyMode}
              onChange={(e) => setTextOnlyMode(e.target.checked)}
              className="rounded"
            />
            <span className="text-sm">Text only mode</span>
          </label>
          
          <div className="text-xs text-muted-foreground pt-2 border-t">
            Helps save data on slow connections
          </div>
        </div>
      </div>
    </div>
  );
}
