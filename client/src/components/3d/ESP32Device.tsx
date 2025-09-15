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
      {/* Main ESP32 board */}
      <group ref={meshRef} onClick={handleClick} onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}>
        <Plane args={[2, 1.2]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <meshStandardMaterial
            map={esp32Texture}
            emissive={hovered ? "#22c55e" : isTransmitting ? "#10b981" : "#000000"}
            emissiveIntensity={hovered ? 0.2 : isTransmitting ? 0.1 : 0}
            transparent
          />
        </Plane>
        {/* Board thickness */}
        <Box args={[2, 0.05, 1.2]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#1a472a" />
        </Box>
      </group>

      {/* Heart Rate Sensor Module */}
      <group ref={heartSensorRef} position={[-2.5, 0.1, 0.8]} onClick={handleClick}>
        <Plane args={[0.6, 0.4]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <meshStandardMaterial
            map={heartSensorTexture}
            emissive={isTransmitting ? "#ef4444" : "#000000"}
            emissiveIntensity={isTransmitting ? 0.3 : 0}
            transparent
          />
        </Plane>
        <Box args={[0.6, 0.05, 0.4]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#1a1a1a" />
        </Box>
      </group>

      {/* SpO2 Sensor Module */}
      <group ref={spO2SensorRef} position={[-2.5, 0.1, -0.8]} onClick={handleClick}>
        <Plane args={[0.5, 0.3]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <meshStandardMaterial
            map={spO2SensorTexture}
            emissive={isTransmitting ? "#3b82f6" : "#000000"}
            emissiveIntensity={isTransmitting ? 0.2 : 0}
            transparent
          />
        </Plane>
        <Box args={[0.5, 0.05, 0.3]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#2d2d2d" />
        </Box>
      </group>

      {/* Charge Module */}
      <group ref={chargeModuleRef} position={[2.5, 0.1, 0]} onClick={handleClick}>
        <Plane args={[0.8, 0.5]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <meshStandardMaterial
            map={batteryModuleTexture}
            emissive="#3b82f6"
            emissiveIntensity={0.2}
            transparent
          />
        </Plane>
        <Box args={[0.8, 0.05, 0.5]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#1e40af" />
        </Box>
      </group>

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
