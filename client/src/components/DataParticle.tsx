import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface DataParticleProps {
  particle: {
    id: string;
    position: THREE.Vector3;
    target: THREE.Vector3;
    speed: number;
    type: 'sensor' | 'processed' | 'alert';
    progress: number;
  };
}

export default function DataParticle({ particle }: DataParticleProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const trailRef = useRef<THREE.Points>(null);
  const trailPositions = useRef<Float32Array>(new Float32Array(30 * 3)); // 10 trail points
  const trailIndex = useRef(0);

  // Animate particle movement
  useFrame((state, delta) => {
    if (meshRef.current) {
      // Update position based on progress
      const currentPos = particle.position.clone().lerp(particle.target, particle.progress);
      meshRef.current.position.copy(currentPos);
      
      // Add floating animation
      meshRef.current.position.y += Math.sin(state.clock.elapsedTime * 2 + particle.id.length) * 0.1;
      
      // Rotation animation
      meshRef.current.rotation.x += delta * 2;
      meshRef.current.rotation.y += delta * 1.5;
      
      // Update trail
      if (trailRef.current) {
        const positions = trailPositions.current;
        const index = trailIndex.current;
        
        // Add current position to trail
        positions[index * 3] = currentPos.x;
        positions[index * 3 + 1] = currentPos.y;
        positions[index * 3 + 2] = currentPos.z;
        
        trailIndex.current = (index + 1) % 10;
        
        // Update the trail geometry
        trailRef.current.geometry.attributes.position.needsUpdate = true;
      }
    }
  });

  const getParticleColor = () => {
    switch (particle.type) {
      case 'sensor': return '#00ff00';
      case 'processed': return '#0088ff';
      case 'alert': return '#ff4444';
      default: return '#ffffff';
    }
  };

  const getParticleSize = () => {
    switch (particle.type) {
      case 'sensor': return 0.08;
      case 'processed': return 0.12;
      case 'alert': return 0.15;
      default: return 0.1;
    }
  };

  useEffect(() => {
    // Initialize trail positions
    for (let i = 0; i < 30; i += 3) {
      trailPositions.current[i] = particle.position.x;
      trailPositions.current[i + 1] = particle.position.y;
      trailPositions.current[i + 2] = particle.position.z;
    }
  }, [particle.position]);

  return (
    <group>
      {/* Main Particle */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[getParticleSize()]} />
        <meshStandardMaterial
          color={getParticleColor()}
          emissive={getParticleColor()}
          emissiveIntensity={0.3}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
      
      {/* Particle Trail */}
      <points ref={trailRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            array={trailPositions.current}
            count={10}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color={getParticleColor()}
          size={0.03}
          transparent
          opacity={0.6}
          sizeAttenuation
        />
      </points>
      
      {/* Particle Glow Effect */}
      <mesh>
        <sphereGeometry args={[getParticleSize() * 2]} />
        <meshStandardMaterial
          color={getParticleColor()}
          transparent
          opacity={0.2}
        />
      </mesh>
    </group>
  );
}
