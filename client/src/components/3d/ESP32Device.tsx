import { useRef, useState, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, Box, Cylinder, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { usePipeline } from "../../lib/stores/usePipeline";

interface ESP32DeviceProps {
  position: [number, number, number];
  onClick?: () => void;
}

export function ESP32Device({ position, onClick }: ESP32DeviceProps) {
  const meshRef = useRef<THREE.Group>(null);
  const heartSensorRef = useRef<THREE.Group>(null);
  const spO2SensorRef = useRef<THREE.Group>(null);
  const additionalSensorRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const { sensorData, isTransmitting } = usePipeline();

  // Load realistic 3D models based on actual sensor images
  const heartSensorModel = useGLTF("/models/heart-rate-sensor-realistic.glb");
  const additionalSensorModel = useGLTF("/models/sensor-module-realistic.glb");

  // Memoize cloned models to avoid re-cloning on every render
  const heartSensorScene = useMemo(() => heartSensorModel.scene.clone(), [heartSensorModel.scene]);
  const additionalSensorScene = useMemo(() => additionalSensorModel.scene.clone(), [additionalSensorModel.scene]);
  const additionalSensorScene2 = useMemo(() => additionalSensorModel.scene.clone(), [additionalSensorModel.scene]);

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle floating animation
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.1;
      
      // Pulse when transmitting
      if (isTransmitting) {
        const scale = 1 + Math.sin(state.clock.elapsedTime * 8) * 0.05;
        meshRef.current.scale.setScalar(scale);
      }
    }

    // Pulse sensors when active
    if (heartSensorRef.current && isTransmitting) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.1;
      heartSensorRef.current.scale.setScalar(pulse);
    }

    if (spO2SensorRef.current && isTransmitting) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.08;
      spO2SensorRef.current.scale.setScalar(pulse);
    }

    if (additionalSensorRef.current && isTransmitting) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.5) * 0.09;
      additionalSensorRef.current.scale.setScalar(pulse);
    }
  });

  const handleClick = (event: any) => {
    event.stopPropagation();
    onClick?.();
  };

  return (
    <group position={position}>
      {/* Compact Integrated Smartwatch */}
      <group ref={meshRef} onClick={handleClick} onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}>
        {/* Main watch case - circular and compact */}
        <Cylinder args={[0.8, 0.8, 0.25]} rotation={[0, 0, 0]} position={[0, 0.125, 0]}>
          <meshStandardMaterial
            color={hovered ? "#2a2a2a" : "#1a1a1a"}
            emissive={hovered ? "#22c55e" : isTransmitting ? "#10b981" : "#000000"}
            emissiveIntensity={hovered ? 0.2 : isTransmitting ? 0.1 : 0}
            metalness={0.8}
            roughness={0.2}
          />
        </Cylinder>
        
        {/* Watch back cover */}
        <Cylinder args={[0.78, 0.78, 0.03]} rotation={[0, 0, 0]} position={[0, -0.01, 0]}>
          <meshStandardMaterial
            color="#1a1a1a"
            metalness={0.7}
            roughness={0.3}
          />
        </Cylinder>
        
        {/* Watch bezel */}
        <Cylinder args={[0.85, 0.85, 0.08]} rotation={[0, 0, 0]} position={[0, 0.28, 0]}>
          <meshStandardMaterial
            color="#4a5568"
            metalness={0.9}
            roughness={0.1}
          />
        </Cylinder>
        
        {/* Digital Crown - properly oriented */}
        <Cylinder args={[0.04, 0.04, 0.1]} rotation={[0, 0, Math.PI / 2]} position={[0.85, 0.125, 0]}>
          <meshStandardMaterial
            color="#6b7280"
            metalness={0.9}
            roughness={0.1}
          />
        </Cylinder>

        {/* Heart Rate Sensor - integrated in watch back */}
        <group ref={heartSensorRef} position={[0.3, -0.008, 0.3]}>
          <primitive 
            object={heartSensorScene} 
            scale={[0.3, 0.3, 0.3]} 
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0, 0]}
          />
          {/* Sensor window */}
          <Cylinder args={[0.12, 0.12, 0.02]} rotation={[0, 0, 0]} position={[0, -0.007, 0]}>
            <meshStandardMaterial
              color="#1a1a1a"
              emissive={isTransmitting ? "#ef4444" : "#000000"}
              emissiveIntensity={isTransmitting ? 0.6 : 0}
              transparent
              opacity={0.8}
            />
          </Cylinder>
        </group>

        {/* SpO2 Sensor - integrated in watch back */}
        <group ref={spO2SensorRef} position={[-0.3, -0.008, 0.3]}>
          <primitive 
            object={additionalSensorScene} 
            scale={[0.25, 0.25, 0.25]} 
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0, 0]}
          />
          {/* Sensor window */}
          <Cylinder args={[0.1, 0.1, 0.02]} rotation={[0, 0, 0]} position={[0, -0.007, 0]}>
            <meshStandardMaterial
              color="#2d2d2d"
              emissive={isTransmitting ? "#3b82f6" : "#000000"}
              emissiveIntensity={isTransmitting ? 0.4 : 0}
              transparent
              opacity={0.8}
            />
          </Cylinder>
        </group>

        {/* Temperature Sensor - integrated in watch back */}
        <group ref={additionalSensorRef} position={[0, -0.008, -0.3]}>
          <primitive 
            object={additionalSensorScene2} 
            scale={[0.2, 0.2, 0.2]} 
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0, 0]}
          />
          {/* Sensor window */}
          <Cylinder args={[0.06, 0.06, 0.02]} rotation={[0, 0, 0]} position={[0, -0.007, 0]}>
            <meshStandardMaterial
              color="#3d3d3d"
              emissive={isTransmitting ? "#f59e0b" : "#000000"}
              emissiveIntensity={isTransmitting ? 0.3 : 0}
              transparent
              opacity={0.8}
            />
          </Cylinder>
        </group>

        {/* Watch Band - extends along Z axis */}
        <Box args={[0.25, 0.12, 1.6]} position={[0, 0.125, -1.2]}>
          <meshStandardMaterial 
            color="#2d3748" 
            roughness={0.6}
            metalness={0.1}
          />
        </Box>
        
        <Box args={[0.25, 0.12, 1.6]} position={[0, 0.125, 1.2]}>
          <meshStandardMaterial 
            color="#2d3748" 
            roughness={0.6}
            metalness={0.1}
          />
        </Box>
        
        {/* Spring bars (connection links) */}
        <Cylinder args={[0.03, 0.03, 0.15]} rotation={[0, 0, Math.PI / 2]} position={[0, 0.125, -0.9]}>
          <meshStandardMaterial color="#6b7280" metalness={0.8} roughness={0.2} />
        </Cylinder>
        <Cylinder args={[0.03, 0.03, 0.15]} rotation={[0, 0, Math.PI / 2]} position={[0, 0.125, 0.9]}>
          <meshStandardMaterial color="#6b7280" metalness={0.8} roughness={0.2} />
        </Cylinder>

        {/* Watch Face Display */}
        <Cylinder args={[0.7, 0.7, 0.02]} rotation={[0, 0, 0]} position={[0, 0.32, 0]}>
          <meshStandardMaterial
            color="#000000"
            emissive="#003d00"
            emissiveIntensity={0.3}
          />
        </Cylinder>
        
        {/* Status LED - small and integrated */}
        <Cylinder args={[0.02, 0.02, 0.03]} position={[0.6, 0.32, 0]} rotation={[0, 0, 0]}>
          <meshStandardMaterial
            color={isTransmitting ? "#22c55e" : "#374151"}
            emissive={isTransmitting ? "#22c55e" : "#000000"}
            emissiveIntensity={isTransmitting ? 0.8 : 0}
          />
        </Cylinder>

      {/* Main Label */}
      <Text
        position={[0, -0.4, 0]}
        fontSize={0.15}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        Health Watch
      </Text>

        {/* Digital Display on Watch Face */}
        {sensorData && (
          <>
            <Text
              position={[0, 0.33, 0]}
              fontSize={0.08}
              color="#00ff00"
              anchorX="center"
              anchorY="middle"
              rotation={[0, 0, 0]}
            >
              {`❤ ${sensorData.heartRate}`}
            </Text>
            <Text
              position={[-0.25, 0.33, 0]}
              fontSize={0.06}
              color="#0088ff"
              anchorX="center"
              anchorY="middle"
              rotation={[0, 0, 0]}
            >
              {`${sensorData.spO2}%`}
            </Text>
            <Text
              position={[0.25, 0.33, 0]}
              fontSize={0.06}
              color="#ff8800"
              anchorX="center"
              anchorY="middle"
              rotation={[0, 0, 0]}
            >
              {`${sensorData.temperature.toFixed(1)}°`}
            </Text>
          </>
        )}
      </group>

      {/* Status display below watch */}
      {sensorData && (
        <Text
          position={[0, -0.6, 0]}
          fontSize={0.08}
          color="#10b981"
          anchorX="center"
          anchorY="middle"
        >
          {isTransmitting ? "📡 Active" : "⏸️ Standby"} | 🔋 87%
        </Text>
      )}
    </group>
  );
}

// Preload the 3D models
useGLTF.preload("/models/heart-rate-sensor-realistic.glb");
useGLTF.preload("/models/sensor-module-realistic.glb");
