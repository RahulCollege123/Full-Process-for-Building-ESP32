import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import * as THREE from 'three';

interface SensorData {
  heartRate: number;
  spO2: number;
  temperature: number;
  ecg: number[];
  timestamp: number;
}

interface SensorDisplayProps {
  data: SensorData;
}

export default function SensorDisplay({ data }: SensorDisplayProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [visible, setVisible] = useState(true);

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Gentle floating animation
      groupRef.current.position.y = -3 + Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
    }
  });

  const getHeartRateStatus = () => {
    if (data.heartRate < 60) return { status: 'low', color: 'text-blue-400' };
    if (data.heartRate > 100) return { status: 'high', color: 'text-red-400' };
    return { status: 'normal', color: 'text-green-400' };
  };

  const getSpO2Status = () => {
    if (data.spO2 < 95) return { status: 'low', color: 'text-red-400' };
    if (data.spO2 < 98) return { status: 'warning', color: 'text-yellow-400' };
    return { status: 'normal', color: 'text-green-400' };
  };

  const getTempStatus = () => {
    if (data.temperature < 36.1 || data.temperature > 37.2) return { status: 'abnormal', color: 'text-red-400' };
    if (data.temperature < 36.5 || data.temperature > 37.0) return { status: 'warning', color: 'text-yellow-400' };
    return { status: 'normal', color: 'text-green-400' };
  };

  const hrStatus = getHeartRateStatus();
  const spO2Status = getSpO2Status();
  const tempStatus = getTempStatus();

  return (
    <group ref={groupRef} position={[-12, -3, 0]}>
      {/* Display Base */}
      <mesh>
        <boxGeometry args={[6, 4, 0.2]} />
        <meshStandardMaterial 
          color="#1a1a1a" 
          metalness={0.8} 
          roughness={0.2}
        />
      </mesh>
      
      {/* Screen Glow */}
      <mesh position={[0, 0, 0.11]}>
        <planeGeometry args={[5.8, 3.8]} />
        <meshStandardMaterial 
          color="#003366" 
          transparent 
          opacity={0.8}
          emissive="#001122"
        />
      </mesh>
      
      {/* Sensor Data Display */}
      <Html
        transform
        occlude
        position={[0, 0, 0.12]}
        style={{
          width: '580px',
          height: '380px',
          pointerEvents: 'none'
        }}
      >
        <div className="w-full h-full bg-black/90 text-white p-4 rounded-lg border border-cyan-500/30">
          <div className="text-center text-cyan-400 font-bold text-lg mb-4">
            Real-time Sensor Data
          </div>
          
          <div className="grid grid-cols-2 gap-4 h-full">
            {/* Heart Rate */}
            <div className="bg-gray-900 rounded p-3">
              <div className="text-sm text-gray-400 mb-1">Heart Rate</div>
              <div className={`text-2xl font-bold ${hrStatus.color}`}>
                {data.heartRate} <span className="text-sm">BPM</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Status: {hrStatus.status}
              </div>
            </div>
            
            {/* SpO2 */}
            <div className="bg-gray-900 rounded p-3">
              <div className="text-sm text-gray-400 mb-1">Blood Oxygen</div>
              <div className={`text-2xl font-bold ${spO2Status.color}`}>
                {data.spO2}%
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Status: {spO2Status.status}
              </div>
            </div>
            
            {/* Temperature */}
            <div className="bg-gray-900 rounded p-3">
              <div className="text-sm text-gray-400 mb-1">Temperature</div>
              <div className={`text-2xl font-bold ${tempStatus.color}`}>
                {data.temperature.toFixed(1)}°C
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Status: {tempStatus.status}
              </div>
            </div>
            
            {/* ECG Waveform */}
            <div className="bg-gray-900 rounded p-3">
              <div className="text-sm text-gray-400 mb-1">ECG Waveform</div>
              <div className="h-16 bg-black rounded flex items-center justify-center">
                <svg width="100%" height="100%" className="text-green-400">
                  <polyline
                    points={data.ecg.map((val, idx) => 
                      `${(idx / data.ecg.length) * 100},${50 - val * 20}`
                    ).join(' ')}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
              </div>
            </div>
          </div>
          
          {/* Timestamp */}
          <div className="text-xs text-gray-500 text-center mt-2">
            Last updated: {new Date(data.timestamp).toLocaleTimeString()}
          </div>
        </div>
      </Html>
    </group>
  );
}
