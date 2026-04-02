import type { DB } from "../database.js";

export function getDeploymentStats(db: DB) {
  const stats = db.prepare(
    "SELECT COUNT(*) as total, SUM(CASE WHEN status='SUCCESS' THEN 1 ELSE 0 END) as success, SUM(CASE WHEN status='FAILED' THEN 1 ELSE 0 END) as failed, SUM(CASE WHEN status='IN_PROGRESS' THEN 1 ELSE 0 END) as in_progress FROM deployments"
  ).get() as any;
  return {
    total: stats.total,
    success: stats.success,
    failed: stats.failed,
    inProgress: stats.in_progress,
    successRate: stats.total > 0 ? +(stats.success / stats.total * 100).toFixed(1) : 0,
  };
}
