import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Box, Sphere, Cylinder } from '@react-three/drei';
import * as THREE from 'three';

interface PipelineStageProps {
  stage: {
    id: string;
    name: string;
    type: string;
    position: [number, number, number];
    color: string;
    description: string;
  };
  index: number;
  isSelected: boolean;
  onClick: () => void;
  processingStatus: 'idle' | 'active' | 'warning' | 'error';
}

export default function PipelineStage({ 
  stage, 
  index, 
  isSelected, 
  onClick, 
  processingStatus 
}: PipelineStageProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Animate based on processing status
  useFrame((state, delta) => {
    if (meshRef.current) {
      // Pulsing animation when active
      if (processingStatus === 'active') {
        const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.1;
        meshRef.current.scale.setScalar(scale);
      } else if (processingStatus === 'warning') {
        const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
        meshRef.current.scale.setScalar(scale);
      } else {
        meshRef.current.scale.setScalar(1);
      }
      
      // Rotation for visual interest
      meshRef.current.rotation.y += delta * 0.5;
    }
  });

  const getStatusColor = () => {
    switch (processingStatus) {
      case 'active': return '#00ff88';
      case 'warning': return '#ffaa00';
      case 'error': return '#ff4444';
      default: return stage.color;
    }
  };

  const getEmissiveColor = () => {
    switch (processingStatus) {
      case 'active': return '#004422';
      case 'warning': return '#442200';
      case 'error': return '#440000';
      default: return '#001122';
    }
  };

  const renderStageGeometry = () => {
    const baseProps = {
      ref: meshRef,
      position: stage.position,
      onClick: onClick,
      onPointerOver: () => setHovered(true),
      onPointerOut: () => setHovered(false),
      castShadow: true,
      receiveShadow: true
    };

    const materialProps = {
      color: getStatusColor(),
      emissive: getEmissiveColor(),
      metalness: 0.8,
      roughness: 0.2,
      transparent: true,
      opacity: hovered || isSelected ? 0.9 : 0.7
    };

    switch (stage.type) {
      case 'hardware':
        return (
          <Box {...baseProps} args={[1.5, 0.5, 2]}>
            <meshStandardMaterial {...materialProps} />
          </Box>
        );
      case 'api':
        return (
          <Cylinder {...baseProps} args={[0.8, 0.8, 1.5, 8]}>
            <meshStandardMaterial {...materialProps} />
          </Cylinder>
        );
      case 'streaming':
        return (
          <Sphere {...baseProps} args={[0.8, 16, 16]}>
            <meshStandardMaterial {...materialProps} />
          </Sphere>
        );
      case 'database':
        return (
          <Box {...baseProps} args={[1.2, 1.8, 1.2]}>
            <meshStandardMaterial {...materialProps} />
          </Box>
        );
      case 'ml':
        return (
          <mesh {...baseProps}>
            <octahedronGeometry args={[1]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        );
      case 'alert':
        return (
          <mesh {...baseProps}>
            <coneGeometry args={[0.8, 1.5, 6]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        );
      default:
        return (
          <Box {...baseProps} args={[1, 1, 1]}>
            <meshStandardMaterial {...materialProps} />
          </Box>
        );
    }
  };

  return (
    <group>
      {renderStageGeometry()}
      
      {/* Stage Label */}
      <Text
        position={[stage.position[0], stage.position[1] + 2, stage.position[2]]}
        fontSize={0.4}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter.json"
      >
        {stage.name}
      </Text>
      
      {/* Status Indicator */}
      <mesh position={[stage.position[0], stage.position[1] + 1.5, stage.position[2]]}>
        <sphereGeometry args={[0.1]} />
        <meshStandardMaterial 
          color={getStatusColor()} 
          emissive={getEmissiveColor()}
        />
      </mesh>
      
      {/* Selection Ring */}
      {isSelected && (
        <mesh 
          position={stage.position} 
          rotation={[Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[1.5, 1.8, 32]} />
          <meshStandardMaterial 
            color="#ffffff" 
            transparent 
            opacity={0.8}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
      
      {/* Processing Effect */}
      {processingStatus === 'active' && (
        <group position={stage.position}>
          {[...Array(3)].map((_, i) => (
            <mesh key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
              <ringGeometry args={[2 + i * 0.3, 2.1 + i * 0.3, 16]} />
              <meshStandardMaterial 
                color="#00ffff" 
                transparent 
                opacity={0.3}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
