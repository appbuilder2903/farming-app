import { useAppStore } from "@/lib/store";
import { getAllCurrencies, getCurrencySymbol } from "@/lib/currency";
import { DollarSign } from "lucide-react";

export function CurrencySelector() {
  const currency = useAppStore((s) => s.currency);
  const setCurrency = useAppStore((s) => s.setCurrency);
  const currencies = getAllCurrencies();

  return (
    <div className="relative group">
      <button
        type="button"
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-sm font-medium"
        aria-label="Select currency"
      >
        <DollarSign size={16} />
        <span>{currency}</span>
      </button>
      
      {/* Dropdown */}
      <div className="absolute right-0 top-full mt-1 w-48 bg-background border border-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
        <div className="p-1 max-h-64 overflow-y-auto">
          {currencies.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => setCurrency(c.code)}
              className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center gap-2
                ${currency === c.code ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
            >
              <span className="font-mono">{getCurrencySymbol(c.code)}</span>
              <span>{c.code}</span>
              <span className="text-xs opacity-70 ml-auto">{c.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
