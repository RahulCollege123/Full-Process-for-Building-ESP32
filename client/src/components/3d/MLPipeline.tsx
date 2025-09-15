import { useState, useEffect, useMemo, useRef } from "react";
import { ESP32Device } from "./ESP32Device";
import { DataNode } from "./DataNode";
import { DataParticle } from "./DataParticle";
import { usePipeline } from "../../lib/stores/usePipeline";
import { useSensorSimulation } from "../../hooks/use-sensor-simulation";

export function MLPipeline() {
  const {
    isTransmitting,
    activeNodes,
    setSelectedNode,
    addParticle,
    removeParticle,
    particles
  } = usePipeline();

  const particleCounter = useRef(0);

  // Initialize sensor simulation
  useSensorSimulation();

  // Pipeline node positions
  const nodePositions = useMemo(() => ({
    esp32: [-8, 0, 0] as [number, number, number],
    fastapi: [-4, 0, 0] as [number, number, number],
    kafka: [0, 0, 0] as [number, number, number],
    database: [4, 0, -2] as [number, number, number],
    ml: [4, 0, 2] as [number, number, number],
    alert: [8, 0, 0] as [number, number, number]
  }), []);

  // Generate data particles periodically
  useEffect(() => {
    if (!isTransmitting) return;

    const interval = setInterval(() => {
      particleCounter.current += 1;
      const baseId = `particle-${Date.now()}-${particleCounter.current}`;

      // ESP32 -> FastAPI
      addParticle({
        id: `${baseId}-esp32-fastapi`,
        startPosition: nodePositions.esp32,
        endPosition: nodePositions.fastapi,
        color: "#10b981"
      });

      // FastAPI -> Kafka (after delay)
      setTimeout(() => {
        addParticle({
          id: `${baseId}-fastapi-kafka`,
          startPosition: nodePositions.fastapi,
          endPosition: nodePositions.kafka,
          color: "#3b82f6"
        });
      }, 1000);

      // Kafka -> Database & ML (after delay)
      setTimeout(() => {
        addParticle({
          id: `${baseId}-kafka-database`,
          startPosition: nodePositions.kafka,
          endPosition: nodePositions.database,
          color: "#8b5cf6"
        });
        addParticle({
          id: `${baseId}-kafka-ml`,
          startPosition: nodePositions.kafka,
          endPosition: nodePositions.ml,
          color: "#ef4444"
        });
      }, 2000);

      // ML -> Alert (after delay)
      setTimeout(() => {
        addParticle({
          id: `${baseId}-ml-alert`,
          startPosition: nodePositions.ml,
          endPosition: nodePositions.alert,
          color: "#f97316"
        });
      }, 3000);
    }, 2000);

    return () => clearInterval(interval);
  }, [isTransmitting, nodePositions, addParticle]);

  // Connection lines between nodes
  const connections = useMemo(() => [
    { start: nodePositions.esp32, end: nodePositions.fastapi },
    { start: nodePositions.fastapi, end: nodePositions.kafka },
    { start: nodePositions.kafka, end: nodePositions.database },
    { start: nodePositions.kafka, end: nodePositions.ml },
    { start: nodePositions.ml, end: nodePositions.alert }
  ], [nodePositions]);

  return (
    <group>
      {/* Connection lines */}
      {connections.map((connection, index) => {
        const start = connection.start;
        const end = connection.end;
        const direction = [end[0] - start[0], end[1] - start[1], end[2] - start[2]];
        const length = Math.sqrt(direction[0] ** 2 + direction[1] ** 2 + direction[2] ** 2);
        const midPoint = [
          (start[0] + end[0]) / 2,
          (start[1] + end[1]) / 2,
          (start[2] + end[2]) / 2
        ] as [number, number, number];

        return (
          <mesh key={index} position={midPoint}>
            <cylinderGeometry args={[0.02, 0.02, length]} />
            <meshStandardMaterial color="#374151" opacity={0.6} transparent />
          </mesh>
        );
      })}

      {/* ESP32 Device */}
      <ESP32Device
        position={nodePositions.esp32}
        onClick={() => setSelectedNode("esp32")}
      />

      {/* Pipeline Nodes */}
      <DataNode
        position={nodePositions.fastapi}
        label="FastAPI"
        type="fastapi"
        isActive={activeNodes.includes("fastapi")}
        onClick={() => setSelectedNode("fastapi")}
      />

      <DataNode
        position={nodePositions.kafka}
        label="Kafka"
        type="kafka"
        isActive={activeNodes.includes("kafka")}
        onClick={() => setSelectedNode("kafka")}
      />

      <DataNode
        position={nodePositions.database}
        label="Database"
        type="database"
        isActive={activeNodes.includes("database")}
        onClick={() => setSelectedNode("database")}
      />

      <DataNode
        position={nodePositions.ml}
        label="ML Model"
        type="ml"
        isActive={activeNodes.includes("ml")}
        onClick={() => setSelectedNode("ml")}
      />

      <DataNode
        position={nodePositions.alert}
        label="Alerts"
        type="alert"
        isActive={activeNodes.includes("alert")}
        onClick={() => setSelectedNode("alert")}
      />

      {/* Data Particles */}
      {particles.map((particle) => (
        <DataParticle
          key={particle.id}
          startPosition={particle.startPosition}
          endPosition={particle.endPosition}
          color={particle.color}
          onComplete={() => removeParticle(particle.id)}
        />
      ))}
    </group>
  );
}
