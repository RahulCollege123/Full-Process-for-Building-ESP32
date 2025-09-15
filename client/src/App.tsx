import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { OrbitControls, Environment } from "@react-three/drei";
import "@fontsource/inter";

import { MLPipeline } from "./components/3d/MLPipeline";
import { SensorDataPanel } from "./components/3d/SensorDataPanel";
import { AlertSystem } from "./components/3d/AlertSystem";

// Main App component
function App() {
  const [showCanvas, setShowCanvas] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check WebGL support
  const checkWebGLSupport = () => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      return !!gl;
    } catch (e) {
      return false;
    }
  };

  // Show the canvas once everything is loaded
  useEffect(() => {
    const isWebGLSupported = checkWebGLSupport();
    setWebglSupported(isWebGLSupported);
    
    if (isWebGLSupported) {
      setShowCanvas(true);
    } else {
      setError('WebGL is not supported in this environment. Please try a different browser or enable WebGL.');
    }
  }, []);

  // Error boundary for Canvas
  const handleCanvasError = (error: any) => {
    console.error('Canvas error:', error);
    setError('3D visualization failed to load. This may be due to browser compatibility issues.');
    setShowCanvas(false);
  };

  if (error) {
    return (
      <div style={{ width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a', color: 'white' }}>
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <h2>ESP32 → FastAPI → ML Pipeline</h2>
          <p style={{ color: '#ff6b6b', margin: '20px 0' }}>{error}</p>
          <div style={{ background: '#1a1a1a', padding: '20px', borderRadius: '8px', maxWidth: '600px' }}>
            <h3>Pipeline Overview:</h3>
            <ul style={{ textAlign: 'left', lineHeight: '1.6' }}>
              <li>📱 ESP32 Device: Collects sensor data (heart rate, SpO2, temperature)</li>
              <li>🔄 FastAPI Backend: Processes and validates sensor data</li>
              <li>📊 Kafka Stream: Handles real-time data streaming</li>
              <li>💾 Database: Stores processed sensor readings</li>
              <li>🤖 ML Model: Detects anomalies and health risks</li>
              <li>🚨 Alert System: Sends notifications for critical events</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {showCanvas && webglSupported && (
        <>
          <Canvas
            camera={{
              position: [-5, 5, 5],
              fov: 50,
              near: 0.1,
              far: 100
            }}
            gl={{
              antialias: false,
              alpha: false,
              powerPreference: "default",
              preserveDrawingBuffer: false,
              failIfMajorPerformanceCaveat: false
            }}
            onError={handleCanvasError}
            onCreated={({ gl }) => {
              // Handle context loss
              gl.domElement.addEventListener('webglcontextlost', (event) => {
                console.log('WebGL context lost, preventing default');
                event.preventDefault();
              });
              
              gl.domElement.addEventListener('webglcontextrestored', () => {
                console.log('WebGL context restored');
              });
            }}
          >
            <color attach="background" args={["#0a0a0a"]} />

            {/* Simple Lighting */}
            <ambientLight intensity={0.6} />
            <directionalLight position={[5, 10, 5]} intensity={0.8} />

            <Suspense fallback={null}>
              <MLPipeline />
            </Suspense>

            {/* Camera Controls */}
            <OrbitControls
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              minDistance={1.0}
              maxDistance={50}
              target={[-8, 0, 0]}
              enableDamping={true}
              dampingFactor={0.05}
              zoomSpeed={1.5}
              panSpeed={1.2}
              rotateSpeed={1.0}
            />
          </Canvas>

          {/* UI Overlays */}
          <SensorDataPanel />
          <AlertSystem />
        </>
      )}
    </div>
  );
}

export default App;
