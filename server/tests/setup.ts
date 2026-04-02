import express from "express";
import { createTestDatabase } from "../src/database.js";
import { seedDatabase } from "../src/seed.js";
import { createServicesRouter } from "../src/routes/services.js";
import { createDeploymentsRouter } from "../src/routes/deployments.js";
import { createEnvironmentsRouter } from "../src/routes/environments.js";
import { createHealthRouter } from "../src/routes/health.js";
import { createAlertsRouter } from "../src/routes/alerts.js";
import { getMetricsSummary } from "../src/services/metricsService.js";

const noop = (_event: string, _data: any) => {};

export function createTestApp() {
  const db = createTestDatabase();
  seedDatabase(db);

  const app = express();
  app.use(express.json());

  app.use("/api/services", createServicesRouter(db));
  app.use("/api/deployments", createDeploymentsRouter(db, noop));
  app.use("/api/environments", createEnvironmentsRouter(db));
  app.use("/api/health", createHealthRouter(db, noop));
  app.use("/api/alerts", createAlertsRouter(db, noop));

  app.get("/api/metrics/summary", (_req, res) => {
    res.json(getMetricsSummary(db));
  });

  return { app, db };
}
