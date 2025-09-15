import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { DataPanel } from "../ui/data-panel";
import { usePipeline } from "../../lib/stores/usePipeline";
import { Activity, Heart, Thermometer, Droplets, Wifi } from "lucide-react";

export function SensorDataPanel() {
  const { sensorData, isTransmitting, selectedNode } = usePipeline();

  if (!sensorData) return null;

  const getHeartRateStatus = (hr: number) => {
    if (hr < 60) return { status: "low", color: "bg-blue-500" };
    if (hr > 100) return { status: "high", color: "bg-red-500" };
    return { status: "normal", color: "bg-green-500" };
  };

  const getSpO2Status = (spo2: number) => {
    if (spo2 < 95) return { status: "low", color: "bg-red-500" };
    return { status: "normal", color: "bg-green-500" };
  };

  const hrStatus = getHeartRateStatus(sensorData.heartRate);
  const spo2Status = getSpO2Status(sensorData.spO2);

  return (
    <div className="absolute top-4 left-4 z-10 space-y-4">
      {/* Main Sensor Data Card */}
      <Card className="w-80 bg-black/80 border-gray-700 text-white backdrop-blur-sm">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Activity className="h-5 w-5 text-green-400" />
            Live Sensor Data
            <Badge variant={isTransmitting ? "default" : "secondary"} className="ml-auto">
              <Wifi className="h-3 w-3 mr-1" />
              {isTransmitting ? "Transmitting" : "Offline"}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <DataPanel
            icon={<Heart className="h-4 w-4" />}
            label="Heart Rate"
            value={`${sensorData.heartRate} BPM`}
            status={hrStatus.status as "normal" | "warning" | "critical" | "low" | "high"}
            statusColor={hrStatus.color}
          />
          
          <DataPanel
            icon={<Droplets className="h-4 w-4" />}
            label="SpO2"
            value={`${sensorData.spO2}%`}
            status={spo2Status.status as "normal" | "warning" | "critical" | "low" | "high"}
            statusColor={spo2Status.color}
          />
          
          <DataPanel
            icon={<Thermometer className="h-4 w-4" />}
            label="Temperature"
            value={`${sensorData.temperature.toFixed(1)}°C`}
            status="normal"
            statusColor="bg-blue-500"
          />

          <div className="text-xs text-gray-400 mt-2">
            Last updated: {new Date(sensorData.timestamp).toLocaleTimeString()}
          </div>
        </CardContent>
      </Card>

      {/* Selected Node Details */}
      {selectedNode && (
        <Card className="w-80 bg-black/80 border-gray-700 text-white backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg capitalize">
              {selectedNode} Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedNode === "esp32" && (
              <div className="space-y-2 text-sm">
                <p>• Microcontroller: ESP32-WROOM-32</p>
                <p>• Wi-Fi: 802.11 b/g/n</p>
                <p>• Sensors: Heart rate, SpO2, Temperature</p>
                <p>• Power: 3.3V, Low power mode enabled</p>
                <p>• Status: {isTransmitting ? "Active" : "Standby"}</p>
              </div>
            )}
            {selectedNode === "fastapi" && (
              <div className="space-y-2 text-sm">
                <p>• Framework: FastAPI + Python</p>
                <p>• Processing: Data validation & cleaning</p>
                <p>• Endpoints: /ingest, /health, /metrics</p>
                <p>• Status: Online, processing requests</p>
              </div>
            )}
            {selectedNode === "kafka" && (
              <div className="space-y-2 text-sm">
                <p>• Message Broker: Apache Kafka</p>
                <p>• Topics: raw-data, processed-data, alerts</p>
                <p>• Throughput: Real-time streaming</p>
                <p>• Status: Healthy, all partitions active</p>
              </div>
            )}
            {selectedNode === "database" && (
              <div className="space-y-2 text-sm">
                <p>• Database: TimescaleDB (PostgreSQL)</p>
                <p>• Storage: Time-series optimized</p>
                <p>• Retention: 30 days hot, 1 year cold</p>
                <p>• Status: Online, accepting writes</p>
              </div>
            )}
            {selectedNode === "ml" && (
              <div className="space-y-2 text-sm">
                <p>• Model: Anomaly Detection (Random Forest)</p>
                <p>• Accuracy: 94.2%</p>
                <p>• Inference Time: ~50ms</p>
                <p>• Status: Ready, monitoring for anomalies</p>
              </div>
            )}
            {selectedNode === "alert" && (
              <div className="space-y-2 text-sm">
                <p>• Channels: SMS, Email, Push notifications</p>
                <p>• Rules: HR {'>'} 120, SpO2 {'<'} 95, ML anomalies</p>
                <p>• Response Time: {'<'} 30 seconds</p>
                <p>• Status: Active monitoring</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
