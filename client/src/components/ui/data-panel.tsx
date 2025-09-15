import { ReactNode } from "react";
import { cn } from "../../lib/utils";

interface DataPanelProps {
  icon: ReactNode;
  label: string;
  value: string;
  status: "normal" | "warning" | "critical" | "low" | "high";
  statusColor: string;
  className?: string;
}

export function DataPanel({
  icon,
  label,
  value,
  status,
  statusColor,
  className
}: DataPanelProps) {
  const getStatusText = (status: string) => {
    switch (status) {
      case "normal":
        return "Normal";
      case "warning":
        return "Warning";
      case "critical":
        return "Critical";
      case "low":
        return "Low";
      case "high":
        return "High";
      default:
        return "Unknown";
    }
  };

  return (
    <div className={cn("flex items-center justify-between p-3 rounded-lg bg-gray-800/50", className)}>
      <div className="flex items-center gap-3">
        <div className="text-gray-400">
          {icon}
        </div>
        <div>
          <div className="text-sm text-gray-300">{label}</div>
          <div className="text-lg font-semibold text-white">{value}</div>
        </div>
      </div>
      <div className="flex flex-col items-end">
        <div className={cn("w-3 h-3 rounded-full", statusColor)} />
        <div className="text-xs text-gray-400 mt-1">{getStatusText(status)}</div>
      </div>
    </div>
  );
}
