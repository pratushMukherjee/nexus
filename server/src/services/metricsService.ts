import type { DB } from "../database.js";
import { getDeploymentStats } from "./deploymentService.js";
import { getOverallHealth } from "./healthService.js";
import { getActiveAlertCount } from "./alertService.js";

export function getMetricsSummary(db: DB) {
  const totalServices = (db.prepare("SELECT COUNT(*) as count FROM services").get() as any).count;
  const deployStats = getDeploymentStats(db);
  const healthStats = getOverallHealth(db);
  const alertStats = getActiveAlertCount(db);
  return { totalServices, deployments: deployStats, health: healthStats, alerts: alertStats };
}
