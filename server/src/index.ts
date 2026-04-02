import express from "express";
import cors from "cors";
import http from "http";
import { getDatabase } from "./database.js";
import { seedDatabase } from "./seed.js";
import { setupWebSocket, broadcast } from "./websocket/handler.js";
import { createServicesRouter } from "./routes/services.js";
import { createDeploymentsRouter } from "./routes/deployments.js";
import { createEnvironmentsRouter } from "./routes/environments.js";
import { createHealthRouter } from "./routes/health.js";
import { createAlertsRouter } from "./routes/alerts.js";
import { getMetricsSummary } from "./services/metricsService.js";
import { config } from "./config.js";

export function createApp(dbPath?: string) {
  const db = getDatabase(dbPath);
  seedDatabase(db);

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.json({ name: "Nexus", version: "1.0.0", status: "operational" });
  });

  app.use("/api/services", createServicesRouter(db));
  app.use("/api/deployments", createDeploymentsRouter(db, broadcast));
  app.use("/api/environments", createEnvironmentsRouter(db));
  app.use("/api/health", createHealthRouter(db, broadcast));
  app.use("/api/alerts", createAlertsRouter(db, broadcast));

  app.get("/api/metrics/summary", (_req, res) => {
    res.json(getMetricsSummary(db));
  });

  return { app, db };
}

if (process.argv[1] && !process.argv[1].includes("vitest")) {
  const { app } = createApp();
  const server = http.createServer(app);
  setupWebSocket(server);
  server.listen(config.port, () => {
    console.log(`Nexus server running on http://localhost:${config.port}`);
    console.log(`WebSocket available on ws://localhost:${config.port}`);
  });
}
