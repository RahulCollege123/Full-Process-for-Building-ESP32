import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, Box, Line, Cylinder, useTexture, Plane } from "@react-three/drei";
import * as THREE from "three";
import { usePipeline } from "../../lib/stores/usePipeline";

interface ESP32DeviceProps {
  position: [number, number, number];
  onClick?: () => void;
}

export function ESP32Device({ position, onClick }: ESP32DeviceProps) {
  const meshRef = useRef<THREE.Group>(null);
  const watchRef = useRef<THREE.Group>(null);
  const heartSensorRef = useRef<THREE.Group>(null);
  const spO2SensorRef = useRef<THREE.Group>(null);
  const chargeModuleRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const { sensorData, isTransmitting } = usePipeline();

  // Load textures for realistic components
  const esp32Texture = useTexture("/textures/esp32-board.png");
  const heartSensorTexture = useTexture("/textures/heart-sensor.png");
  const spO2SensorTexture = useTexture("/textures/spo2-sensor.png");
  const batteryModuleTexture = useTexture("/textures/battery-module.png");

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle floating animation
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime) * 0.1;
      
      // Pulse when transmitting
      if (isTransmitting) {
        const scale = 1 + Math.sin(state.clock.elapsedTime * 8) * 0.05;
        meshRef.current.scale.setScalar(scale);
      }
    }

    // Animate watch display
    if (watchRef.current) {
      watchRef.current.rotation.z = state.clock.elapsedTime * 0.5;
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

    if (chargeModuleRef.current) {
      // Gentle charge indicator animation - apply to the plane child
      const plane = chargeModuleRef.current.children.find(child => child.type === 'Mesh') as THREE.Mesh;
      if (plane && plane.material) {
        const material = plane.material as THREE.MeshStandardMaterial;
        if (material.emissiveIntensity !== undefined) {
          material.emissiveIntensity = 0.2 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
        }
      }
    }
  });

  const handleClick = (event: any) => {
    event.stopPropagation();
    onClick?.();
  };

  return (
    <group position={position}>
      {/* Main Smartwatch Body - Rounded */}
      <group ref={meshRef} onClick={handleClick} onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}>
        {/* Watch case - circular */}
        <Cylinder args={[1.2, 1.2, 0.3]} rotation={[0, 0, 0]} position={[0, 0.15, 0]}>
          <meshStandardMaterial
            color={hovered ? "#2a2a2a" : "#1a1a1a"}
            emissive={hovered ? "#22c55e" : isTransmitting ? "#10b981" : "#000000"}
            emissiveIntensity={hovered ? 0.2 : isTransmitting ? 0.1 : 0}
            metalness={0.8}
            roughness={0.2}
          />
        </Cylinder>
        
        {/* Watch bezel */}
        <Cylinder args={[1.3, 1.3, 0.1]} rotation={[0, 0, 0]} position={[0, 0.35, 0]}>
          <meshStandardMaterial
            color="#4a5568"
            metalness={0.9}
            roughness={0.1}
          />
        </Cylinder>
        
        {/* Watch band - left side */}
        <Box args={[0.4, 0.15, 2]} position={[-1.5, 0.15, 0]}>
          <meshStandardMaterial color="#2d3748" />
        </Box>
        
        {/* Watch band - right side */}
        <Box args={[0.4, 0.15, 2]} position={[1.5, 0.15, 0]}>
          <meshStandardMaterial color="#2d3748" />
        </Box>
      </group>

      {/* Heart Rate Sensor - Bottom of watch */}
      <group ref={heartSensorRef} position={[0, -0.1, 1.5]} onClick={handleClick}>
        <Cylinder args={[0.2, 0.2, 0.1]} rotation={[0, 0, 0]}>
          <meshStandardMaterial
            color="#1a1a1a"
            emissive={isTransmitting ? "#ef4444" : "#000000"}
            emissiveIntensity={isTransmitting ? 0.8 : 0}
          />
        </Cylinder>
        {/* Heart sensor LEDs */}
        <Cylinder args={[0.15, 0.15, 0.12]} rotation={[0, 0, 0]} position={[0, 0, 0]}>
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={isTransmitting ? 1 : 0.3}
          />
        </Cylinder>
      </group>

      {/* SpO2 Sensor - Bottom right of watch */}
      <group ref={spO2SensorRef} position={[0.8, -0.1, 1.2]} onClick={handleClick}>
        <Cylinder args={[0.15, 0.15, 0.08]} rotation={[0, 0, 0]}>
          <meshStandardMaterial
            color="#2d2d2d"
            emissive={isTransmitting ? "#3b82f6" : "#000000"}
            emissiveIntensity={isTransmitting ? 0.6 : 0}
          />
        </Cylinder>
      </group>

      {/* Power Module - Left side of watch */}
      <group ref={chargeModuleRef} position={[-2.2, 0.15, 0]} onClick={handleClick}>
        <Box args={[0.4, 0.6, 0.8]}>
          <meshStandardMaterial
            color="#1e40af"
            emissive="#3b82f6"
            emissiveIntensity={0.3}
            metalness={0.7}
            roughness={0.3}
          />
        </Box>
        {/* Charging port */}
        <Box args={[0.15, 0.1, 0.05]} position={[-0.25, 0, 0]}>
          <meshStandardMaterial color="#000000" />
        </Box>
        {/* Power indicator LED */}
        <Cylinder args={[0.05, 0.05, 0.1]} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.35, 0]}>
          <meshStandardMaterial
            color="#10b981"
            emissive="#10b981"
            emissiveIntensity={0.8}
          />
        </Cylinder>
      </group>

      {/* Connection Wires */}
      <Line
        points={[[0, 0.1, 1.2], [0, 0, 1.5]]}
        color="#ef4444"
        lineWidth={2}
      />
      <Line
        points={[[0.6, 0.1, 1], [0.8, 0, 1.2]]}
        color="#3b82f6"
        lineWidth={2}
      />
      <Line
        points={[[-1.2, 0.15, 0], [-2, 0.15, 0]]}
        color="#f59e0b"
        lineWidth={3}
      />

      {/* Enhanced Watch Display */}
      <group ref={watchRef} position={[0, 0.45, 0]}>
        {/* Watch screen */}
        <Cylinder args={[0.8, 0.8, 0.02]} rotation={[0, 0, 0]} position={[0, 0, 0]}>
          <meshStandardMaterial
            color="#000000"
            emissive="#003d00"
            emissiveIntensity={0.3}
          />
        </Cylinder>
        
        {/* Watch hour markers */}
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i * Math.PI * 2) / 12;
          const x = Math.cos(angle) * 0.65;
          const z = Math.sin(angle) * 0.65;
          return (
            <Box key={i} args={[0.02, 0.02, 0.05]} position={[x, 0.02, z]}>
              <meshStandardMaterial 
                color="#10b981" 
                emissive="#10b981" 
                emissiveIntensity={0.8} 
              />
            </Box>
          );
        })}

        {/* Digital display in center */}
        {sensorData && (
          <>
            <Text
              position={[0, 0.03, 0]}
              fontSize={0.1}
              color="#00ff00"
              anchorX="center"
              anchorY="middle"
              rotation={[-Math.PI / 2, 0, 0]}
            >
              {`${sensorData.heartRate}`}
            </Text>
            <Text
              position={[0, 0.03, -0.15]}
              fontSize={0.05}
              color="#00aa00"
              anchorX="center"
              anchorY="middle"
              rotation={[-Math.PI / 2, 0, 0]}
            >
              BPM
            </Text>
            <Text
              position={[0, 0.03, 0.2]}
              fontSize={0.06}
              color="#0088ff"
              anchorX="center"
              anchorY="middle"
              rotation={[-Math.PI / 2, 0, 0]}
            >
              {`SpO2: ${sensorData.spO2}%`}
            </Text>
          </>
        )}
      </group>

      {/* Wi-Fi antenna on top of watch */}
      <Box args={[0.05, 0.5, 0.05]} position={[0, 0.8, 0]}>
        <meshStandardMaterial color="#6b7280" />
      </Box>

      {/* Status LED indicators on watch rim */}
      <Cylinder args={[0.03, 0.03, 0.05]} position={[0.9, 0.45, 0.9]} rotation={[0, 0, 0]}>
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={0.8}
        />
      </Cylinder>
      <Cylinder args={[0.03, 0.03, 0.05]} position={[-0.9, 0.45, 0.9]} rotation={[0, 0, 0]}>
        <meshStandardMaterial
          color={isTransmitting ? "#22c55e" : "#374151"}
          emissive={isTransmitting ? "#22c55e" : "#000000"}
          emissiveIntensity={isTransmitting ? 0.8 : 0}
        />
      </Cylinder>

      {/* Label */}
      <Text
        position={[0, -0.8, 0]}
        fontSize={0.3}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        Health Watch Pro
      </Text>

      {/* Sensor labels */}
      <Text
        position={[0, -0.5, 1.5]}
        fontSize={0.12}
        color="#ef4444"
        anchorX="center"
        anchorY="middle"
      >
        HR Sensor
      </Text>
      <Text
        position={[0.8, -0.5, 1.2]}
        fontSize={0.1}
        color="#3b82f6"
        anchorX="center"
        anchorY="middle"
      >
        SpO2
      </Text>
      <Text
        position={[-2.2, -0.3, 0]}
        fontSize={0.12}
        color="#f59e0b"
        anchorX="center"
        anchorY="middle"
      >
        Power Bank
      </Text>

      {/* Real-time sensor readings display */}
      {sensorData && (
        <Text
          position={[0, -1.2, 0]}
          fontSize={0.15}
          color="#10b981"
          anchorX="center"
          anchorY="middle"
        >
          {`Temp: ${sensorData.temperature.toFixed(1)}°C | Battery: 87%`}
        </Text>
      )}
    </group>
  );
}
