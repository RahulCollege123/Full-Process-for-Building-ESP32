import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Sphere } from "@react-three/drei";
import * as THREE from "three";

interface DataParticleProps {
  startPosition: [number, number, number];
  endPosition: [number, number, number];
  color?: string;
  speed?: number;
  onComplete?: () => void;
}

export function DataParticle({
  startPosition,
  endPosition,
  color = "#10b981",
  speed = 1,
  onComplete
}: DataParticleProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const progress = useRef(0);
  const startPos = useRef(new THREE.Vector3(...startPosition));
  const endPos = useRef(new THREE.Vector3(...endPosition));

  useEffect(() => {
    progress.current = 0;
    startPos.current.set(...startPosition);
    endPos.current.set(...endPosition);
  }, [startPosition, endPosition]);

  useFrame((state, delta) => {
    if (meshRef.current) {
      progress.current += delta * speed;
      
      if (progress.current >= 1) {
        progress.current = 1;
        if (onComplete) {
          onComplete();
        }
        return;
      }

      // Interpolate position
      const currentPos = new THREE.Vector3().lerpVectors(
        startPos.current,
        endPos.current,
        progress.current
      );

      // Add some curve to the path
      const height = Math.sin(progress.current * Math.PI) * 2;
      currentPos.y += height;

      meshRef.current.position.copy(currentPos);

      // Scale based on progress for fade effect
      const scale = Math.sin(progress.current * Math.PI) * 0.3 + 0.1;
      meshRef.current.scale.setScalar(scale);
    }
  });

  return (
    <Sphere ref={meshRef} args={[0.1]}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.5}
      />
    </Sphere>
  );
}
