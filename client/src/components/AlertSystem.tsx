import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';

interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  message: string;
  timestamp: number;
  duration: number;
}

interface AlertSystemProps {
  alerts: Alert[];
}

export default function AlertSystem({ alerts }: AlertSystemProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current && alerts.length > 0) {
      // Pulsing animation for critical alerts
      const hasCritical = alerts.some(alert => alert.type === 'critical');
      if (hasCritical) {
        const scale = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.1;
        groupRef.current.scale.setScalar(scale);
      } else {
        groupRef.current.scale.setScalar(1);
      }
    }
  });

  if (alerts.length === 0) return null;

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'critical': return '#ff4444';
      case 'warning': return '#ffaa00';
      case 'info': return '#4444ff';
      default: return '#888888';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical': return '🚨';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      default: return '📋';
    }
  };

  return (
    <group ref={groupRef} position={[12, 3, 0]}>
      {/* Alert Panel Base */}
      <mesh>
        <boxGeometry args={[8, 6, 0.2]} />
        <meshStandardMaterial 
          color="#2a0a0a" 
          metalness={0.8} 
          roughness={0.2}
        />
      </mesh>
      
      {/* Alert Glow */}
      <mesh position={[0, 0, 0.11]}>
        <planeGeometry args={[7.8, 5.8]} />
        <meshStandardMaterial 
          color={alerts[0] ? getAlertColor(alerts[0].type) : '#444444'} 
          transparent 
          opacity={0.1}
          emissive={alerts[0] ? getAlertColor(alerts[0].type) : '#000000'}
          emissiveIntensity={0.1}
        />
      </mesh>
      
      {/* Alert Content */}
      <Html
        transform
        occlude
        position={[0, 0, 0.12]}
        style={{
          width: '780px',
          height: '580px',
          pointerEvents: 'none'
        }}
      >
        <div className="w-full h-full bg-black/95 text-white p-4 rounded-lg border-2 border-red-500/50">
          <div className="text-center text-red-400 font-bold text-xl mb-4 flex items-center justify-center gap-2">
            🚨 Alert System
          </div>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {alerts.slice(0, 5).map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-lg border-l-4 ${
                  alert.type === 'critical' ? 'bg-red-900/30 border-red-500' :
                  alert.type === 'warning' ? 'bg-yellow-900/30 border-yellow-500' :
                  'bg-blue-900/30 border-blue-500'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">{getAlertIcon(alert.type)}</span>
                  <span className={`font-bold text-sm uppercase ${
                    alert.type === 'critical' ? 'text-red-400' :
                    alert.type === 'warning' ? 'text-yellow-400' :
                    'text-blue-400'
                  }`}>
                    {alert.type}
                  </span>
                  <span className="text-xs text-gray-500 ml-auto">
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                
                <div className="text-sm text-gray-200 mb-2">
                  {alert.message}
                </div>
                
                {/* Progress bar showing time remaining */}
                <div className="w-full bg-gray-700 rounded-full h-1">
                  <div
                    className={`h-1 rounded-full ${
                      alert.type === 'critical' ? 'bg-red-500' :
                      alert.type === 'warning' ? 'bg-yellow-500' :
                      'bg-blue-500'
                    }`}
                    style={{
                      width: `${Math.max(0, ((alert.duration - (Date.now() - alert.timestamp)) / alert.duration) * 100)}%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          
          {alerts.length > 5 && (
            <div className="text-center text-gray-500 text-sm mt-3">
              +{alerts.length - 5} more alerts...
            </div>
          )}
        </div>
      </Html>
      
      {/* Alert Beacon for critical alerts */}
      {alerts.some(alert => alert.type === 'critical') && (
        <mesh position={[0, 3.5, 0]}>
          <sphereGeometry args={[0.2]} />
          <meshStandardMaterial 
            color="#ff4444" 
            emissive="#ff0000"
            emissiveIntensity={0.5}
          />
        </mesh>
      )}
    </group>
  );
}
