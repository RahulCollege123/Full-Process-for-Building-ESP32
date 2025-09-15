import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // ESP32 ML Pipeline API endpoints
  
  // Endpoint for ESP32 to send sensor data
  app.post("/api/ingest", async (req, res) => {
    try {
      const { heartRate, spO2, temperature, deviceId } = req.body;
      
      // Validate input data
      if (!heartRate || !spO2 || !temperature) {
        return res.status(400).json({ 
          message: "Missing required sensor data fields" 
        });
      }
      
      // Simulate data processing and validation
      const processedData = {
        heartRate: Number(heartRate),
        spO2: Number(spO2),
        temperature: Number(temperature),
        deviceId: deviceId || "esp32-default",
        timestamp: new Date().toISOString(),
        processed: true
      };
      
      // Here you would typically:
      // 1. Validate and clean the data
      // 2. Send to Kafka/message queue
      // 3. Store in time-series database
      // 4. Run ML anomaly detection
      // 5. Trigger alerts if needed
      
      console.log("Received sensor data:", processedData);
      
      res.json({ 
        status: "success", 
        message: "Data ingested successfully",
        data: processedData
      });
    } catch (error) {
      console.error("Error processing sensor data:", error);
      res.status(500).json({ 
        message: "Internal server error during data ingestion" 
      });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      services: {
        api: "online",
        database: "connected",
        kafka: "running",
        ml_model: "loaded"
      }
    });
  });

  // Metrics endpoint for monitoring
  app.get("/api/metrics", (req, res) => {
    res.json({
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      timestamp: new Date().toISOString(),
      pipeline_stats: {
        total_requests: Math.floor(Math.random() * 10000),
        successful_predictions: Math.floor(Math.random() * 9500),
        anomalies_detected: Math.floor(Math.random() * 50),
        avg_processing_time: "45ms"
      }
    });
  });

  // Simulate ML model prediction endpoint
  app.post("/api/predict", async (req, res) => {
    try {
      const { features } = req.body;
      
      if (!features) {
        return res.status(400).json({
          message: "Features array required for prediction"
        });
      }

      // Simulate ML model inference
      const prediction = {
        anomaly_score: Math.random(),
        is_anomaly: Math.random() > 0.85, // 15% chance of anomaly
        confidence: 0.85 + Math.random() * 0.15,
        model_version: "v1.2.3",
        inference_time_ms: Math.floor(Math.random() * 100) + 20
      };

      res.json({
        status: "success",
        prediction,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error during ML prediction:", error);
      res.status(500).json({
        message: "Error during model inference"
      });
    }
  });

  // Get recent alerts
  app.get("/api/alerts", (req, res) => {
    const sampleAlerts = [
      {
        id: "alert_001",
        type: "critical",
        message: "Heart rate anomaly detected",
        timestamp: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
        resolved: false
      },
      {
        id: "alert_002", 
        type: "warning",
        message: "Low SpO2 reading",
        timestamp: new Date(Date.now() - 600000).toISOString(), // 10 minutes ago
        resolved: true
      }
    ];

    res.json({
      status: "success",
      alerts: sampleAlerts,
      total: sampleAlerts.length
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
