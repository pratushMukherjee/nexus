import type { DB } from "../database.js";

export function getOverallHealth(db: DB) {
  const checks = db.prepare(
    "SELECT hc.* FROM health_checks hc INNER JOIN (SELECT MAX(id) as max_id FROM health_checks GROUP BY service_id, environment_id) latest ON hc.id = latest.max_id"
  ).all() as any[];
  return {
    healthy: checks.filter(c => c.status === "HEALTHY").length,
    degraded: checks.filter(c => c.status === "DEGRADED").length,
    unhealthy: checks.filter(c => c.status === "UNHEALTHY").length,
    avgResponseTime: checks.length > 0 ? Math.round(checks.reduce((sum: number, c: any) => sum + (c.response_time_ms || 0), 0) / checks.length) : 0,
  };
}
