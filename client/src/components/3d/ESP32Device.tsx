import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, Box, Line, Cylinder } from "@react-three/drei";
import * as THREE from "three";
import { usePipeline } from "../../lib/stores/usePipeline";

interface ESP32DeviceProps {
  position: [number, number, number];
  onClick?: () => void;
}

export function ESP32Device({ position, onClick }: ESP32DeviceProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const watchRef = useRef<THREE.Group>(null);
  const heartSensorRef = useRef<THREE.Mesh>(null);
  const spO2SensorRef = useRef<THREE.Mesh>(null);
  const chargeModuleRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const { sensorData, isTransmitting } = usePipeline();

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
      // Gentle charge indicator animation
      const material = chargeModuleRef.current.material as THREE.MeshStandardMaterial;
      if (material && material.emissiveIntensity !== undefined) {
        material.emissiveIntensity = 0.3 + Math.sin(state.clock.elapsedTime * 2) * 0.2;
      }
    }
  });

  const handleClick = (event: any) => {
    event.stopPropagation();
    onClick?.();
  };

  return (
    <group position={position}>
      {/* Main ESP32 board */}
      <Box
        ref={meshRef}
        args={[2, 0.3, 1.2]}
        onClick={handleClick}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={hovered ? "#22c55e" : "#1f2937"}
          emissive={isTransmitting ? "#10b981" : "#000000"}
          emissiveIntensity={isTransmitting ? 0.3 : 0}
        />
      </Box>

      {/* Heart Rate Sensor Module */}
      <Box
        ref={heartSensorRef}
        args={[0.6, 0.2, 0.4]}
        position={[-2.5, 0.1, 0.8]}
        onClick={handleClick}
      >
        <meshStandardMaterial
          color="#1a1a1a"
          emissive={isTransmitting ? "#ef4444" : "#000000"}
          emissiveIntensity={isTransmitting ? 0.4 : 0}
        />
      </Box>

      {/* SpO2 Sensor Module */}
      <Box
        ref={spO2SensorRef}
        args={[0.5, 0.15, 0.3]}
        position={[-2.5, 0.1, -0.8]}
        onClick={handleClick}
      >
        <meshStandardMaterial
          color="#2d2d2d"
          emissive={isTransmitting ? "#3b82f6" : "#000000"}
          emissiveIntensity={isTransmitting ? 0.3 : 0}
        />
      </Box>

      {/* Charge Module */}
      <Box
        ref={chargeModuleRef}
        args={[0.8, 0.1, 0.5]}
        position={[2.5, 0.1, 0]}
        onClick={handleClick}
      >
        <meshStandardMaterial
          color="#1e40af"
          emissive="#3b82f6"
          emissiveIntensity={0.3}
        />
      </Box>

      {/* Connection Wires */}
      <Line
        points={[[-1, 0.1, 0.6], [-2.2, 0.1, 0.8]]}
        color="#f59e0b"
        lineWidth={3}
      />
      <Line
        points={[[-1, 0.1, -0.6], [-2.2, 0.1, -0.8]]}
        color="#3b82f6"
        lineWidth={3}
      />
      <Line
        points={[[1, 0.1, 0], [2.2, 0.1, 0]]}
        color="#ef4444"
        lineWidth={3}
      />

      {/* Watch Display Circle */}
      <group ref={watchRef} position={[0, 0.5, 0]}>
        <Cylinder args={[0.4, 0.4, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <meshStandardMaterial
            color="#000000"
            emissive="#10b981"
            emissiveIntensity={0.2}
            transparent
            opacity={0.8}
          />
        </Cylinder>
        
        {/* Watch hour markers */}
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i * Math.PI * 2) / 12;
          const x = Math.cos(angle) * 0.35;
          const z = Math.sin(angle) * 0.35;
          return (
            <Box key={i} args={[0.03, 0.03, 0.1]} position={[x, 0.03, z]}>
              <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.5} />
            </Box>
          );
        })}

        {/* Digital display in center */}
        {sensorData && (
          <Text
            position={[0, 0.03, 0]}
            fontSize={0.08}
            color="#00ff00"
            anchorX="center"
            anchorY="middle"
            rotation={[-Math.PI / 2, 0, 0]}
          >
            {`${sensorData.heartRate} BPM`}
          </Text>
        )}
      </group>

      {/* Wi-Fi antenna representation */}
      <Box args={[0.1, 1, 0.1]} position={[0.8, 0.5, 0]}>
        <meshStandardMaterial color="#6b7280" />
      </Box>

      {/* Status LED indicators */}
      <Box args={[0.1, 0.1, 0.1]} position={[-0.7, 0.2, 0.4]}>
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={0.5}
        />
      </Box>
      <Box args={[0.1, 0.1, 0.1]} position={[-0.5, 0.2, 0.4]}>
        <meshStandardMaterial
          color={isTransmitting ? "#22c55e" : "#374151"}
          emissive={isTransmitting ? "#22c55e" : "#000000"}
          emissiveIntensity={isTransmitting ? 0.5 : 0}
        />
      </Box>

      {/* Label */}
      <Text
        position={[0, -0.8, 0]}
        fontSize={0.3}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        ESP32 Health Monitor
      </Text>

      {/* Sensor labels */}
      <Text
        position={[-2.5, -0.3, 0.8]}
        fontSize={0.12}
        color="#ef4444"
        anchorX="center"
        anchorY="middle"
      >
        HR Sensor
      </Text>
      <Text
        position={[-2.5, -0.3, -0.8]}
        fontSize={0.12}
        color="#3b82f6"
        anchorX="center"
        anchorY="middle"
      >
        SpO2 Sensor
      </Text>
      <Text
        position={[2.5, -0.3, 0]}
        fontSize={0.12}
        color="#f59e0b"
        anchorX="center"
        anchorY="middle"
      >
        Power Module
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
          {`HR: ${sensorData.heartRate} | SpO2: ${sensorData.spO2}% | Temp: ${sensorData.temperature.toFixed(1)}°C`}
        </Text>
      )}
    </group>
  );
}
