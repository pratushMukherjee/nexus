# Nexus — Cloud Deployment & Infrastructure Dashboard

Real-time cloud deployment management and infrastructure monitoring platform. Tracks service deployments across environments, monitors health, and manages alerts with WebSocket live updates. Modeled after Palantir Apollo.

## Architecture

```
┌────────────────────┐         ┌──────────────────────────────────┐
│   React Dashboard  │◀──REST──│        Express API Server        │
│   (Vite + TS)      │         │                                  │
│                    │◀──WS────│  ┌──────────┐  ┌──────────────┐  │
│  ServiceGrid       │         │  │  Routes   │  │  WebSocket   │  │
│  DeploymentList    │         │  │ services  │  │  broadcast   │  │
│  AlertPanel        │         │  │ deploys   │  └──────────────┘  │
│  MetricsBar        │         │  │ health    │                    │
└────────────────────┘         │  │ alerts    │  ┌──────────────┐  │
                               │  └─────┬────┘  │  Services     │  │
                               │        │       │  deployment   │  │
                               │  ┌─────▼────┐  │  health       │  │
                               │  │  SQLite   │  │  metrics      │  │
                               │  │  (better- │  └──────────────┘  │
                               │  │  sqlite3) │                    │
                               │  └──────────┘                    │
                               └──────────────────────────────────┘
```

## Tech Stack

TypeScript 5 · React 18 · Vite 6 · Express 4 · better-sqlite3 · WebSocket (ws) · Vitest · Supertest

## Quick Start

```bash
git clone https://github.com/pratushMukherjee/nexus.git
cd nexus

# Server
cd server && npm install && npm run seed
npm run dev  # http://localhost:3001

# Client (new terminal)
cd client && npm install
npm run dev  # http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/services` | List all services | No |
| POST | `/api/services` | Create service | API Key |
| GET | `/api/services/:id` | Get service | No |
| PUT | `/api/services/:id` | Update service | API Key |
| DELETE | `/api/services/:id` | Delete service | API Key |
| GET | `/api/deployments` | List deployments (filter: service_id, environment_id, status) | No |
| POST | `/api/deployments` | Trigger deployment | API Key |
| GET | `/api/deployments/latest` | Latest per service/env | No |
| POST | `/api/deployments/:id/rollback` | Rollback deployment | API Key |
| POST | `/api/deployments/:id/promote` | Promote to next env | API Key |
| GET | `/api/environments` | List environments | No |
| GET | `/api/health` | Health overview | No |
| GET | `/api/health/services` | All service health | No |
| POST | `/api/health/check` | Record health check | No |
| GET | `/api/alerts` | List alerts (filter: status, severity) | No |
| POST | `/api/alerts` | Create alert | No |
| PUT | `/api/alerts/:id/acknowledge` | Acknowledge alert | No |
| PUT | `/api/alerts/:id/resolve` | Resolve alert | No |
| GET | `/api/metrics/summary` | Overall metrics | No |

## WebSocket Events

Connect to `ws://localhost:3001` for live updates:

| Event | Description |
|-------|-------------|
| `deployment:completed` | Deployment finished |
| `health:updated` | Health check recorded |
| `alert:triggered` | New alert created |
| `alert:resolved` | Alert resolved |

## Seed Data

- 3 environments (dev, staging, production)
- 8 microservices (auth, user, payment, notification, analytics, search, api-gateway, ml-pipeline)
- 24 deployments with mixed statuses
- 24 health checks across services and environments
- 5 alerts (active, acknowledged, resolved)

## Testing

```bash
cd server && npm test
```

## License

MIT
