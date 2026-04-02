import type { DB } from "../database.js";

export function getActiveAlertCount(db: DB) {
  const counts = db.prepare(
    "SELECT COUNT(*) as active, SUM(CASE WHEN severity='CRITICAL' THEN 1 ELSE 0 END) as critical, SUM(CASE WHEN severity='WARNING' THEN 1 ELSE 0 END) as warning FROM alerts WHERE status IN ('ACTIVE', 'ACKNOWLEDGED')"
  ).get() as any;
  return { active: counts.active, critical: counts.critical, warning: counts.warning };
}
