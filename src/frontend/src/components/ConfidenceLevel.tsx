import { CheckCircle, AlertCircle, XCircle } from "lucide-react";

interface ConfidenceLevelProps {
  confidence: number; // 0-100
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
}

export function ConfidenceLevel({ confidence, showLabel = true, size = "md" }: ConfidenceLevelProps) {
  const getConfidenceColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-950/20";
    if (score >= 60) return "text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-950/20";
    if (score >= 40) return "text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-950/20";
    return "text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-950/20";
  };

  const getConfidenceIcon = (score: number) => {
    if (score >= 80) return <CheckCircle size={16} />;
    if (score >= 60) return <AlertCircle size={16} />;
    return <XCircle size={16} />;
  };

  const getConfidenceLabel = (score: number) => {
    if (score >= 80) return "High Confidence";
    if (score >= 60) return "Medium Confidence";
    if (score >= 40) return "Low Confidence";
    return "Very Low Confidence";
  };

  const getConfidenceText = (score: number) => {
    if (score >= 80) return "AI is very confident about this result";
    if (score >= 60) return "AI is moderately confident about this result";
    if (score >= 40) return "AI has low confidence about this result";
    return "AI is very uncertain about this result";
  };

  const sizeClasses = {
    sm: "text-xs px-2 py-1",
    md: "text-sm px-3 py-1.5", 
    lg: "text-base px-4 py-2"
  };

  const iconSize = {
    sm: 12,
    md: 16,
    lg: 20
  }[size];

  return (
    <div className="flex items-center gap-2">
      <div className={`flex items-center gap-1.5 rounded-full ${getConfidenceColor(confidence)} ${sizeClasses[size]}`}>
        {getConfidenceIcon(confidence)}
        {showLabel && (
          <span className="font-medium">
            {confidence}%
          </span>
        )}
      </div>
      
      {showLabel && size !== "sm" && (
        <div className="text-xs text-muted-foreground">
          {getConfidenceLabel(confidence)}
        </div>
      )}
    </div>
  );
}

// AI Response wrapper with confidence
export function AIResponse({ 
  response, 
  confidence, 
  source = "AI Analysis",
  children 
}: { 
  response: string; 
  confidence: number; 
  source?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">{source}</span>
        <ConfidenceLevel confidence={confidence} size="sm" />
      </div>
      
      <div className="card-elevated p-4">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {response}
        </p>
      </div>
      
      {confidence < 60 && (
        <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
          <AlertCircle size={16} className="text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-amber-800 dark:text-amber-200">
            <strong>Note:</strong> This result has low confidence. Please verify with local agricultural experts before taking action.
          </p>
        </div>
      )}
      
      {children}
    </div>
  );
}

// Confidence meter component
export function ConfidenceMeter({ confidence }: { confidence: number }) {
  const getColor = (score: number) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-yellow-500";
    if (score >= 40) return "bg-orange-500";
    return "bg-red-500";
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Confidence</span>
        <span>{confidence}%</span>
      </div>
      
      <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
        <div 
          className={`h-full transition-all duration-500 ${getColor(confidence)}`}
          style={{ width: `${confidence}%` }}
        />
      </div>
    </div>
  );
}
