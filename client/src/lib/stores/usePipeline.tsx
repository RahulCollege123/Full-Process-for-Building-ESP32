import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export interface SensorData {
  heartRate: number;
  spO2: number;
  temperature: number;
  ecg: number[];
  timestamp: number;
}

export interface DataParticle {
  id: string;
  startPosition: [number, number, number];
  endPosition: [number, number, number];
  color: string;
}

export interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  message: string;
  timestamp: number;
  duration: number;
}

export interface PipelineStage {
  id: string;
  name: string;
  type: string;
  position: [number, number, number];
  color: string;
  description: string;
  metrics?: {
    throughput: string;
    latency: string;
    successRate: string;
  };
}

interface PipelineState {
  // Sensor data
  sensorData: SensorData | null;
  isTransmitting: boolean;
  
  // Pipeline state
  activeNodes: string[];
  selectedNode: string | null;
  selectedStage: PipelineStage | null;
  processingStatus: Record<string, 'idle' | 'active' | 'warning' | 'error'>;
  
  // Data flow
  particles: DataParticle[];
  
  // Alerts
  alerts: Alert[];
  
  // Actions
  setSensorData: (data: SensorData) => void;
  setTransmitting: (transmitting: boolean) => void;
  setActiveNodes: (nodes: string[]) => void;
  setSelectedNode: (node: string | null) => void;
  setSelectedStage: (stage: PipelineStage | null) => void;
  setProcessingStatus: (status: Record<string, 'idle' | 'active' | 'warning' | 'error'>) => void;
  addParticle: (particle: DataParticle) => void;
  removeParticle: (id: string) => void;
  addAlert: (alert: Alert) => void;
  clearAlert: (index: number) => void;
  clearAllAlerts: () => void;
}

export const usePipeline = create<PipelineState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    sensorData: null,
    isTransmitting: false,
    activeNodes: [],
    selectedNode: null,
    selectedStage: null,
    processingStatus: {},
    particles: [],
    alerts: [],
    
    // Actions
    setSensorData: (data) => {
      set({ sensorData: data });
      
      // Activate nodes based on data flow
      const { setActiveNodes } = get();
      setActiveNodes(["fastapi", "kafka", "database", "ml"]);
      
      // Clear active nodes after processing time
      setTimeout(() => {
        setActiveNodes([]);
      }, 3000);
    },
    
    setTransmitting: (transmitting) => set({ isTransmitting: transmitting }),
    
    setActiveNodes: (nodes) => set({ activeNodes: nodes }),
    
    setSelectedNode: (node) => set({ selectedNode: node }),
    
    setSelectedStage: (stage) => set({ selectedStage: stage }),
    
    setProcessingStatus: (status) => set({ processingStatus: status }),
    
    addParticle: (particle) => {
      set((state) => ({
        particles: [...state.particles, particle]
      }));
    },
    
    removeParticle: (id) => {
      set((state) => ({
        particles: state.particles.filter(p => p.id !== id)
      }));
    },
    
    addAlert: (alert) => {
      set((state) => ({
        alerts: [...state.alerts, alert]
      }));
    },
    
    clearAlert: (index) => {
      set((state) => ({
        alerts: state.alerts.filter((_, i) => i !== index)
      }));
    },
    
    clearAllAlerts: () => set({ alerts: [] })
  }))
);

// Auto-start transmission when component mounts
export const startPipelineSimulation = () => {
  const { setTransmitting } = usePipeline.getState();
  setTransmitting(true);
};

export const stopPipelineSimulation = () => {
  const { setTransmitting } = usePipeline.getState();
  setTransmitting(false);
};
