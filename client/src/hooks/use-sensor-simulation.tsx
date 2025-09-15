import { useEffect } from "react";
import { usePipeline, type SensorData, startPipelineSimulation } from "../lib/stores/usePipeline";

export function useSensorSimulation() {
  const { setSensorData, isTransmitting } = usePipeline();

  useEffect(() => {
    // Start the pipeline simulation when hook mounts
    startPipelineSimulation();

    if (!isTransmitting) return;

    const generateSensorData = (): SensorData => {
      const baseHeartRate = 75;
      const baseSpO2 = 98;
      const baseTemperature = 36.8;
      
      // Add some realistic variation and occasional anomalies
      const heartRateVariation = Math.random() * 20 - 10; // ±10 BPM
      const spO2Variation = Math.random() * 4 - 2; // ±2%
      const temperatureVariation = Math.random() * 1 - 0.5; // ±0.5°C
      
      // Simulate occasional anomalies (5% chance)
      const hasAnomaly = Math.random() < 0.05;
      
      let heartRate = baseHeartRate + heartRateVariation;
      let spO2 = baseSpO2 + spO2Variation;
      let temperature = baseTemperature + temperatureVariation;
      
      if (hasAnomaly) {
        // Simulate different types of anomalies
        const anomalyType = Math.random();
        if (anomalyType < 0.3) {
          // High heart rate
          heartRate = 120 + Math.random() * 30;
        } else if (anomalyType < 0.6) {
          // Low SpO2
          spO2 = 85 + Math.random() * 10;
        } else {
          // High temperature
          temperature = 38.5 + Math.random() * 2;
        }
      }
      
      // Generate ECG waveform data (simplified)
      const ecg = Array.from({ length: 20 }, (_, i) => {
        const baseWave = Math.sin(i * 0.3) * 0.5;
        const qrsComplex = i === 10 ? 2 : i === 11 ? -1 : 0;
        return baseWave + qrsComplex + (Math.random() - 0.5) * 0.1;
      });
      
      return {
        heartRate: Math.round(Math.max(40, Math.min(180, heartRate))),
        spO2: Math.round(Math.max(80, Math.min(100, spO2))),
        temperature: Math.max(35, Math.min(42, temperature)),
        ecg,
        timestamp: Date.now()
      };
    };

    // Generate initial data
    setSensorData(generateSensorData());

    // Update sensor data every 2 seconds
    const interval = setInterval(() => {
      setSensorData(generateSensorData());
    }, 2000);

    return () => clearInterval(interval);
  }, [isTransmitting, setSensorData]);

  // Return null since this is just a data hook
  return null;
}
