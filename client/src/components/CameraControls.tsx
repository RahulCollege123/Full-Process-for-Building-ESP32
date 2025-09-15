import { useFrame, useThree } from '@react-three/fiber';
import { useKeyboardControls } from '@react-three/drei';
import { useRef } from 'react';
import * as THREE from 'three';

const CAMERA_SPEED = 5;

export default function CameraControls() {
  const { camera } = useThree();
  const [, getKeys] = useKeyboardControls();
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    const keys = getKeys();
    
    // Reset velocity
    velocity.current.set(0, 0, 0);
    
    // Get camera's forward, right, and up vectors
    camera.getWorldDirection(direction.current);
    const forward = direction.current.clone();
    const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
    const up = camera.up.clone();
    
    // Apply movement based on keys
    if (keys.forward) velocity.current.add(forward.multiplyScalar(CAMERA_SPEED * delta));
    if (keys.backward) velocity.current.add(forward.multiplyScalar(-CAMERA_SPEED * delta));
    if (keys.leftward) velocity.current.add(right.multiplyScalar(-CAMERA_SPEED * delta));
    if (keys.rightward) velocity.current.add(right.multiplyScalar(CAMERA_SPEED * delta));
    if (keys.up) velocity.current.add(up.multiplyScalar(CAMERA_SPEED * delta));
    if (keys.down) velocity.current.add(up.multiplyScalar(-CAMERA_SPEED * delta));
    
    // Apply velocity to camera position
    camera.position.add(velocity.current);
    
    // Reset camera to initial position
    if (keys.reset) {
      camera.position.set(15, 10, 15);
      camera.lookAt(0, 0, 0);
    }
  });

  return null;
}
