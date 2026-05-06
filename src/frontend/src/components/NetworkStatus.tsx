import { useAppStore } from "@/lib/store";
import { Wifi, WifiOff, Signal, SignalLow, SignalMedium } from "lucide-react";
import { useEffect } from "react";

export function NetworkStatus() {
  const networkStatus = useAppStore((s) => s.networkStatus);
  const dataSavingMode = useAppStore((s) => s.dataSavingMode);
  const setNetworkStatus = useAppStore((s) => s.setNetworkStatus);
  const setDataSavingMode = useAppStore((s) => s.setDataSavingMode);
  const textOnlyMode = useAppStore((s) => s.textOnlyMode);

  useEffect(() => {
    const updateNetworkStatus = () => {
      const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
      
      const newStatus = {
        isOnline: navigator.onLine,
        connectionType: connection?.type || 'unknown',
        effectiveType: connection?.effectiveType || 'unknown',
        downlink: connection?.downlink || 0,
        rtt: connection?.rtt || 0,
        saveData: connection?.saveData || false,
      };

      setNetworkStatus(newStatus);

      // Auto-enable data saving for slow connections
      if (connection && (connection.saveData || connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g')) {
        setDataSavingMode(true);
      }
    };

    updateNetworkStatus();

    const handleOnline = () => updateNetworkStatus();
    const handleOffline = () => updateNetworkStatus();
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Listen for connection changes
    const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    if (connection) {
      connection.addEventListener('change', updateNetworkStatus);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (connection) {
        connection.removeEventListener('change', updateNetworkStatus);
      }
    };
  }, [setNetworkStatus, setDataSavingMode]);

  const getConnectionIcon = () => {
    if (!networkStatus.isOnline) return <WifiOff size={16} className="text-red-500" />;
    
    switch (networkStatus.effectiveType) {
      case 'slow-2g':
      case '2g':
        return <SignalLow size={16} className="text-orange-500" />;
      case '3g':
        return <SignalMedium size={16} className="text-yellow-500" />;
      case '4g':
        return <Signal size={16} className="text-green-500" />;
      default:
        return <Wifi size={16} className="text-green-500" />;
    }
  };

  const getConnectionText = () => {
    if (!networkStatus.isOnline) return "Offline";
    
    const type = networkStatus.effectiveType.toUpperCase();
    const saveData = networkStatus.saveData ? " (Save Data)" : "";
    return `${type}${saveData}`;
  };

  return (
    <div className="flex items-center gap-2 text-xs">
      {getConnectionIcon()}
      <span className="text-muted-foreground hidden sm:inline">
        {getConnectionText()}
      </span>
      
      {/* Data Saving Mode Indicator */}
      {dataSavingMode && (
        <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs font-medium">
          Data Saver
        </span>
      )}
      
      {/* Text Only Mode Indicator */}
      {textOnlyMode && (
        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
          Text Only
        </span>
      )}
    </div>
  );
}
