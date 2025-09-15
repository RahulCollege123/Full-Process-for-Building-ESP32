# Overview

This is a full-stack web application that provides a 3D visualization of an ESP32 → FastAPI → ML Pipeline for IoT sensor data processing. The system simulates real-time collection and processing of medical sensor data (heart rate, SpO2, temperature, ECG) through a complete data pipeline, from ESP32 devices to machine learning analysis and alert systems. The application features an interactive 3D interface built with React Three Fiber that visualizes data flow, pipeline stages, and real-time health monitoring alerts.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript and Vite for fast development builds
- **3D Visualization**: React Three Fiber ecosystem (@react-three/fiber, @react-three/drei, @react-three/postprocessing) for immersive pipeline visualization
- **UI Components**: Radix UI components with Tailwind CSS for consistent design system
- **State Management**: Custom Zustand stores for pipeline data, sensor simulation, and application state
- **Build System**: Vite with GLSL shader support and asset handling for 3D models and audio files

## Backend Architecture
- **Server**: Express.js with TypeScript serving both API endpoints and static assets
- **API Design**: RESTful endpoints focused on ESP32 data ingestion (`/api/ingest`)
- **Data Processing**: Real-time sensor data validation, cleaning, and anomaly detection simulation
- **Development Mode**: Integrated Vite middleware for hot module replacement during development

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon Database serverless PostgreSQL for cloud deployment
- **Schema**: User management with extensible structure for sensor data storage
- **Migration Strategy**: Drizzle Kit for database schema migrations and management

## Authentication and Authorization
- **Current State**: Basic user schema implemented with username/password fields
- **Storage Interface**: Abstracted storage layer (IStorage) with in-memory implementation for development
- **Future Extensibility**: Designed to support session management and role-based access control

## External Dependencies
- **Database Service**: Neon Database (@neondatabase/serverless) for PostgreSQL hosting
- **UI Framework**: Comprehensive Radix UI component library for accessible interface elements
- **3D Graphics**: Three.js ecosystem for WebGL-based 3D rendering and animations
- **State Management**: TanStack Query for server state management and caching
- **Styling**: Tailwind CSS with custom design tokens and dark mode support
- **Development Tools**: ESBuild for production builds, TypeScript for type safety

## Pipeline Simulation System
The application includes a sophisticated simulation system that mimics real IoT data flow:
- **Sensor Data Generation**: Realistic heart rate, SpO2, and temperature readings with anomaly injection
- **Data Particles**: Visual representation of data flowing through pipeline stages (ESP32 → FastAPI → Kafka → Database → ML → Alerts)
- **Real-time Processing**: Simulated data validation, queuing, and machine learning anomaly detection
- **Alert System**: Dynamic health monitoring with critical, warning, and info-level notifications
- **Interactive Controls**: User-controllable data transmission, visualization settings, and alert management