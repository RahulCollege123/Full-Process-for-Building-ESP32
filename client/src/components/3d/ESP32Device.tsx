import { useRef, useState, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, Box, Line, useGLTF } from "@react-three/drei";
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
  const esp32Model = useGLTF("/models/esp32-board-realistic.glb");
  const heartSensorModel = useGLTF("/models/heart-rate-sensor-realistic.glb");
  const additionalSensorModel = useGLTF("/models/sensor-module-realistic.glb");

  // Memoize cloned models to avoid re-cloning on every render
  const esp32Scene = useMemo(() => esp32Model.scene.clone(), [esp32Model.scene]);
  const heartSensorScene = useMemo(() => heartSensorModel.scene.clone(), [heartSensorModel.scene]);
  const additionalSensorScene = useMemo(() => additionalSensorModel.scene.clone(), [additionalSensorModel.scene]);
  const additionalSensorScene2 = useMemo(() => additionalSensorModel.scene.clone(), [additionalSensorModel.scene]);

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
      {/* Main ESP32 Development Board */}
      <group ref={meshRef} onClick={handleClick} onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}>
        <primitive 
          object={esp32Scene} 
          scale={[2.5, 2.5, 2.5]} 
          rotation={[0, 0, 0]}
          position={[0, 0, 0]}
        />
        {/* Hover glow effect */}
        {hovered && (
          <Box args={[4, 0.2, 2]} position={[0, -0.1, 0]}>
            <meshStandardMaterial
              color="#22c55e"
              emissive="#22c55e"
              emissiveIntensity={0.3}
              transparent
              opacity={0.5}
            />
          </Box>
        )}
      </group>

      {/* Heart Rate Sensor Module */}
      <group ref={heartSensorRef} position={[1.5, 0.2, 1.2]} onClick={handleClick}>
        <primitive 
          object={heartSensorScene} 
          scale={[3, 3, 3]} 
          rotation={[0, Math.PI / 4, 0]}
          position={[0, 0, 0]}
        />
        {/* Active glow when transmitting */}
        {isTransmitting && (
          <Box args={[0.8, 0.1, 0.8]} position={[0, -0.05, 0]}>
            <meshStandardMaterial
              color="#ef4444"
              emissive="#ef4444"
              emissiveIntensity={0.4}
              transparent
              opacity={0.6}
            />
          </Box>
        )}
      </group>

      {/* SpO2 Sensor Module */}
      <group ref={spO2SensorRef} position={[-1.5, 0.2, 1.2]} onClick={handleClick}>
        <primitive 
          object={additionalSensorScene} 
          scale={[3, 3, 3]} 
          rotation={[0, -Math.PI / 4, 0]}
          position={[0, 0, 0]}
        />
        {/* Active glow when transmitting */}
        {isTransmitting && (
          <Box args={[0.6, 0.1, 0.6]} position={[0, -0.05, 0]}>
            <meshStandardMaterial
              color="#3b82f6"
              emissive="#3b82f6"
              emissiveIntensity={0.4}
              transparent
              opacity={0.6}
            />
          </Box>
        )}
      </group>

      {/* Additional Sensor Module */}
      <group ref={additionalSensorRef} position={[0, 0.2, -1.8]} onClick={handleClick}>
        <primitive 
          object={additionalSensorScene2} 
          scale={[2.8, 2.8, 2.8]} 
          rotation={[0, Math.PI, 0]}
          position={[0, 0, 0]}
        />
        {/* Active glow when transmitting */}
        {isTransmitting && (
          <Box args={[0.7, 0.1, 0.7]} position={[0, -0.05, 0]}>
            <meshStandardMaterial
              color="#f59e0b"
              emissive="#f59e0b"
              emissiveIntensity={0.4}
              transparent
              opacity={0.6}
            />
          </Box>
        )}
      </group>

      {/* Connection Wires */}
      <Line
        points={[[0.8, 0.1, 0.2], [1.5, 0.1, 1.2]]}
        color="#ef4444"
        lineWidth={3}
      />
      <Line
        points={[[-0.8, 0.1, 0.2], [-1.5, 0.1, 1.2]]}
        color="#3b82f6"
        lineWidth={3}
      />
      <Line
        points={[[0, 0.1, -0.5], [0, 0.1, -1.8]]}
        color="#f59e0b"
        lineWidth={3}
      />

      {/* WiFi Antenna */}
      <Box args={[0.05, 0.6, 0.05]} position={[0, 0.7, 0]}>
        <meshStandardMaterial color="#6b7280" metalness={0.8} roughness={0.2} />
      </Box>
      
      {/* Status LED indicators */}
      <Box args={[0.1, 0.05, 0.1]} position={[1.5, 0.3, 0]} rotation={[0, 0, 0]}>
        <meshStandardMaterial
          color={isTransmitting ? "#22c55e" : "#374151"}
          emissive={isTransmitting ? "#22c55e" : "#000000"}
          emissiveIntensity={isTransmitting ? 0.8 : 0}
        />
      </Box>

      {/* Main Label */}
      <Text
        position={[0, -0.8, 0]}
        fontSize={0.25}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        ESP32 IoT Hub
      </Text>

      {/* Sensor labels */}
      <Text
        position={[1.5, -0.2, 1.2]}
        fontSize={0.12}
        color="#ef4444"
        anchorX="center"
        anchorY="middle"
      >
        Heart Rate
      </Text>
      <Text
        position={[-1.5, -0.2, 1.2]}
        fontSize={0.12}
        color="#3b82f6"
        anchorX="center"
        anchorY="middle"
      >
        SpO2 Sensor
      </Text>
      <Text
        position={[0, -0.2, -1.8]}
        fontSize={0.12}
        color="#f59e0b"
        anchorX="center"
        anchorY="middle"
      >
        Temp Sensor
      </Text>

      {/* Real-time sensor readings display */}
      {sensorData && (
        <>
          <Text
            position={[0, -1.1, 0]}
            fontSize={0.12}
            color="#10b981"
            anchorX="center"
            anchorY="middle"
          >
            {`❤️ ${sensorData.heartRate} BPM | 🩸 ${sensorData.spO2}% | 🌡️ ${sensorData.temperature.toFixed(1)}°C`}
          </Text>
          <Text
            position={[0, -1.3, 0]}
            fontSize={0.1}
            color="#22c55e"
            anchorX="center"
            anchorY="middle"
          >
            Status: {isTransmitting ? "Transmitting" : "Standby"} | Battery: 87%
          </Text>
        </>
      )}
    </group>
  );
}

// Preload the 3D models
useGLTF.preload("/models/esp32-board-realistic.glb");
useGLTF.preload("/models/heart-rate-sensor-realistic.glb");
useGLTF.preload("/models/sensor-module-realistic.glb");
