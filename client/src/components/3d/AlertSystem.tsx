import { useEffect, useState } from "react";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import { usePipeline } from "../../lib/stores/usePipeline";
import { AlertTriangle, Heart, Activity, X } from "lucide-react";

interface AlertMessage {
  id: string;
  type: "warning" | "critical" | "info";
  message: string;
  timestamp: Date;
}

export function AlertSystem() {
  const { sensorData, alerts, clearAlert } = usePipeline();
  const [localAlerts, setLocalAlerts] = useState<AlertMessage[]>([]);

  useEffect(() => {
    if (!sensorData) return;

    const newAlerts: AlertMessage[] = [];

    // Check for heart rate anomalies
    if (sensorData.heartRate > 120) {
      newAlerts.push({
        id: `hr-high-${Date.now()}`,
        type: "critical",
        message: `High heart rate detected: ${sensorData.heartRate} BPM`,
        timestamp: new Date()
      });
    } else if (sensorData.heartRate < 50) {
      newAlerts.push({
        id: `hr-low-${Date.now()}`,
        type: "warning",
        message: `Low heart rate detected: ${sensorData.heartRate} BPM`,
        timestamp: new Date()
      });
    }

    // Check for SpO2 anomalies
    if (sensorData.spO2 < 95) {
      newAlerts.push({
        id: `spo2-low-${Date.now()}`,
        type: "critical",
        message: `Low oxygen saturation: ${sensorData.spO2}%`,
        timestamp: new Date()
      });
    }

    // Check for temperature anomalies
    if (sensorData.temperature > 38.5) {
      newAlerts.push({
        id: `temp-high-${Date.now()}`,
        type: "warning",
        message: `High temperature detected: ${sensorData.temperature.toFixed(1)}°C`,
        timestamp: new Date()
      });
    }

    if (newAlerts.length > 0) {
      setLocalAlerts(prev => [...newAlerts, ...prev].slice(0, 5)); // Keep only latest 5 alerts
    }
  }, [sensorData]);

  const removeAlert = (id: string) => {
    setLocalAlerts(prev => prev.filter(alert => alert.id !== id));
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "critical":
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case "warning":
        return <Heart className="h-4 w-4 text-yellow-500" />;
      default:
        return <Activity className="h-4 w-4 text-blue-500" />;
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case "critical":
        return "border-red-500 bg-red-500/10";
      case "warning":
        return "border-yellow-500 bg-yellow-500/10";
      default:
        return "border-blue-500 bg-blue-500/10";
    }
  };

  if (localAlerts.length === 0 && alerts.length === 0) return null;

  return (
    <div className="absolute top-4 right-4 z-10 w-96 space-y-2">
      <Card className="bg-black/80 border-gray-700 text-white backdrop-blur-sm">
        <CardContent className="pt-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <h3 className="font-semibold">Alert System</h3>
            <Badge variant="destructive" className="ml-auto">
              {localAlerts.length + alerts.length} Active
            </Badge>
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto">
            {/* Local sensor alerts */}
            {localAlerts.map((alert) => (
              <Alert key={alert.id} className={`${getAlertColor(alert.type)} border`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-2">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1">
                      <AlertDescription className="text-sm">
                        {alert.message}
                      </AlertDescription>
                      <div className="text-xs text-gray-400 mt-1">
                        {alert.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => removeAlert(alert.id)}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </Alert>
            ))}

            {/* Global alerts from store */}
            {alerts.map((alert, index) => (
              <Alert key={index} className="border-blue-500 bg-blue-500/10 border">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-2">
                    <Activity className="h-4 w-4 text-blue-500" />
                    <div className="flex-1">
                      <AlertDescription className="text-sm">
                        {alert.message}
                      </AlertDescription>
                    </div>
                  </div>
                  <button
                    onClick={() => clearAlert(index)}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </Alert>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="mt-4 pt-3 border-t border-gray-700">
            <div className="flex gap-2">
              <button className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 rounded text-sm font-medium transition-colors">
                Emergency Call
              </button>
              <button className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm font-medium transition-colors">
                Contact Doctor
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
