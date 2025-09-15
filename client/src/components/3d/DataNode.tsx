import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, Box, Sphere } from "@react-three/drei";
import * as THREE from "three";

interface DataNodeProps {
  position: [number, number, number];
  label: string;
  type: "fastapi" | "kafka" | "database" | "ml" | "alert";
  isActive?: boolean;
  onClick?: () => void;
}

export function DataNode({ position, label, type, isActive = false, onClick }: DataNodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const getColor = () => {
    switch (type) {
      case "fastapi": return "#3b82f6"; // Blue
      case "kafka": return "#f59e0b"; // Amber
      case "database": return "#8b5cf6"; // Purple
      case "ml": return "#ef4444"; // Red
      case "alert": return "#f97316"; // Orange
      default: return "#6b7280"; // Gray
    }
  };

  const getShape = () => {
    switch (type) {
      case "fastapi": return "box";
      case "kafka": return "cylinder";
      case "database": return "box";
      case "ml": return "sphere";
      case "alert": return "octahedron";
      default: return "box";
    }
  };

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle rotation
      meshRef.current.rotation.y += 0.01;
      
      // Pulse when active
      if (isActive) {
        const scale = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.1;
        meshRef.current.scale.setScalar(scale);
      }
    }
  });

  const handleClick = (event: any) => {
    event.stopPropagation();
    onClick?.();
  };

  const color = getColor();
  const shape = getShape();

  return (
    <group position={position}>
      {/* Main node shape */}
      {shape === "box" && (
        <Box
          ref={meshRef}
          args={[1.5, 1.5, 1.5]}
          onClick={handleClick}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        >
          <meshStandardMaterial
            color={hovered ? "#ffffff" : color}
            emissive={isActive ? color : "#000000"}
            emissiveIntensity={isActive ? 0.2 : 0}
          />
        </Box>
      )}

      {shape === "sphere" && (
        <Sphere
          ref={meshRef}
          args={[1, 32, 32]}
          onClick={handleClick}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        >
          <meshStandardMaterial
            color={hovered ? "#ffffff" : color}
            emissive={isActive ? color : "#000000"}
            emissiveIntensity={isActive ? 0.2 : 0}
          />
        </Sphere>
      )}

      {shape === "cylinder" && (
        <mesh
          ref={meshRef}
          onClick={handleClick}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        >
          <cylinderGeometry args={[1, 1, 1.5, 8]} />
          <meshStandardMaterial
            color={hovered ? "#ffffff" : color}
            emissive={isActive ? color : "#000000"}
            emissiveIntensity={isActive ? 0.2 : 0}
          />
        </mesh>
      )}

      {shape === "octahedron" && (
        <mesh
          ref={meshRef}
          onClick={handleClick}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        >
          <octahedronGeometry args={[1]} />
          <meshStandardMaterial
            color={hovered ? "#ffffff" : color}
            emissive={isActive ? color : "#000000"}
            emissiveIntensity={isActive ? 0.2 : 0}
          />
        </mesh>
      )}

      {/* Label */}
      <Text
        position={[0, -1.5, 0]}
        fontSize={0.3}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>

      {/* Connection indicators */}
      {isActive && (
        <Sphere args={[0.1]} position={[0, 1.2, 0]}>
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.8}
          />
        </Sphere>
      )}
    </group>
  );
}
