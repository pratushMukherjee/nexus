# Nexus - Project Plan

## Overview
Cloud deployment and infrastructure monitoring dashboard inspired by Palantir Apollo.

## Architecture Decisions
- **Monorepo**: Server (Express) and Client (React/Vite) in one repo for ease of development
- **SQLite**: Zero-config, embedded database via better-sqlite3 for portability
- **WebSocket**: Real-time updates for deployments and health checks via ws library
- **API Key Auth**: Simple header-based auth for write operations (production would use OAuth2)

## Data Model
- Environments: dev -> staging -> production promotion pipeline
- Services: Microservices tracked with metadata (language, team, port)
- Deployments: Versioned deployments with rollback and promotion support
- Health Checks: Response time, CPU, memory, error rate per service per environment
- Alerts: Severity-based alerting with acknowledge/resolve lifecycle

## Key Features
1. Real-time deployment tracking with WebSocket broadcast
2. Service health monitoring with color-coded status grid
3. Environment promotion workflow (dev -> staging -> prod)
4. Deployment rollback with audit trail
5. Alert management lifecycle (active -> acknowledged -> resolved)
