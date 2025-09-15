import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, Box } from "@react-three/drei";
import * as THREE from "three";
import { usePipeline } from "../../lib/stores/usePipeline";

interface ESP32DeviceProps {
  position: [number, number, number];
  onClick?: () => void;
}

export function ESP32Device({ position, onClick }: ESP32DeviceProps) {
  const meshRef = useRef<THREE.Mesh>(null);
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
        ESP32
      </Text>

      {/* Sensor readings display */}
      {sensorData && (
        <Text
          position={[0, -1.2, 0]}
          fontSize={0.15}
          color="#10b981"
          anchorX="center"
          anchorY="middle"
        >
          {`HR: ${sensorData.heartRate} | SpO2: ${sensorData.spO2}%`}
        </Text>
      )}
    </group>
  );
}
