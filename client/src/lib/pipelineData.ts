export const PIPELINE_STAGES = [
  {
    id: 'esp32',
    name: 'ESP32 Device',
    type: 'hardware',
    position: [-8, 0, 0] as [number, number, number],
    color: '#00ff88',
    description: 'ESP32 microcontroller collecting sensor data from heart rate, SpO2, ECG, and temperature sensors. Includes buffering for offline resilience.',
    metrics: {
      throughput: '10 samples/sec',
      latency: '< 100ms',
      successRate: '99.2%'
    }
  },
  {
    id: 'fastapi',
    name: 'FastAPI Backend',
    type: 'api',
    position: [-4, 0, 0] as [number, number, number],
    color: '#0088ff',
    description: 'FastAPI server handling data ingestion, validation, and initial preprocessing. Performs noise reduction and data cleaning.',
    metrics: {
      throughput: '500 req/min',
      latency: '< 50ms',
      successRate: '99.8%'
    }
  },
  {
    id: 'kafka',
    name: 'Kafka Stream',
    type: 'streaming',
    position: [0, 0, 0] as [number, number, number],
    color: '#ffaa00',
    description: 'Apache Kafka handles real-time data streaming and queuing. Prevents database overload and ensures data delivery.',
    metrics: {
      throughput: '1000 msg/sec',
      latency: '< 10ms',
      successRate: '99.9%'
    }
  },
  {
    id: 'database',
    name: 'TimescaleDB',
    type: 'database',
    position: [4, 0, 0] as [number, number, number],
    color: '#ff6600',
    description: 'Time-series database storing processed sensor data. Implements hot/cold storage strategy for efficiency.',
    metrics: {
      throughput: '10k writes/sec',
      latency: '< 5ms',
      successRate: '99.95%'
    }
  },
  {
    id: 'ml-model',
    name: 'ML Model',
    type: 'ml',
    position: [8, 0, 0] as [number, number, number],
    color: '#aa00ff',
    description: 'Machine Learning model for real-time anomaly detection and health risk prediction. Trained on historical patient data.',
    metrics: {
      throughput: '100 predictions/sec',
      latency: '< 200ms',
      successRate: '94.5%'
    }
  },
  {
    id: 'alerts',
    name: 'Alert System',
    type: 'alert',
    position: [12, 0, 0] as [number, number, number],
    color: '#ff4444',
    description: 'Intelligent alerting system that sends notifications via SMS, push notifications, and emergency calls when anomalies are detected.',
    metrics: {
      throughput: '50 alerts/hour',
      latency: '< 1s',
      successRate: '100%'
    }
  }
];

export const SENSOR_TYPES = {
  HEART_RATE: 'heart_rate',
  SPO2: 'spo2',
  TEMPERATURE: 'temperature',
  ECG: 'ecg'
} as const;

export const ALERT_TYPES = {
  CRITICAL: 'critical',
  WARNING: 'warning',
  INFO: 'info'
} as const;

export const PROCESSING_STATUS = {
  IDLE: 'idle',
  ACTIVE: 'active',
  WARNING: 'warning',
  ERROR: 'error'
} as const;
