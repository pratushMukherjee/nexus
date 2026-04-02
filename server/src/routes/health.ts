import { Router, Request, Response } from "express";
import type { DB } from "../database.js";

export function createHealthRouter(db: DB, broadcast: (event: string, data: any) => void): Router {
  const router = Router();

  router.get("/", (_req: Request, res: Response) => {
    const services = db.prepare("SELECT * FROM services").all() as any[];
    const latestChecks = db.prepare(
      "SELECT hc.* FROM health_checks hc INNER JOIN (SELECT MAX(id) as max_id FROM health_checks GROUP BY service_id, environment_id) latest ON hc.id = latest.max_id"
    ).all() as any[];
    const healthy = latestChecks.filter(h => h.status === "HEALTHY").length;
    const degraded = latestChecks.filter(h => h.status === "DEGRADED").length;
    const unhealthy = latestChecks.filter(h => h.status === "UNHEALTHY").length;
    res.json({ total_services: services.length, healthy, degraded, unhealthy, checks: latestChecks.length });
  });

  router.get("/services", (_req: Request, res: Response) => {
    const checks = db.prepare(
      "SELECT hc.*, s.name as service_name, e.name as environment_name FROM health_checks hc JOIN services s ON hc.service_id=s.id JOIN environments e ON hc.environment_id=e.id INNER JOIN (SELECT MAX(id) as max_id FROM health_checks GROUP BY service_id, environment_id) latest ON hc.id = latest.max_id ORDER BY s.name, e.promotion_order"
    ).all();
    res.json(checks);
  });

  router.get("/services/:id", (req: Request, res: Response) => {
    const checks = db.prepare(
      "SELECT hc.*, e.name as environment_name FROM health_checks hc JOIN environments e ON hc.environment_id=e.id WHERE hc.service_id=? ORDER BY hc.checked_at DESC LIMIT 30"
    ).all(req.params.id);
    res.json(checks);
  });

  router.post("/check", (req: Request, res: Response) => {
    const { service_id, environment_id, status, response_time_ms, cpu_usage, memory_usage, error_rate } = req.body;
    if (!service_id || !environment_id || !status) {
      res.status(400).json({ error: "service_id, environment_id, status are required" });
      return;
    }
    const result = db.prepare(
      "INSERT INTO health_checks (service_id, environment_id, status, response_time_ms, cpu_usage, memory_usage, error_rate) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).run(service_id, environment_id, status, response_time_ms || null, cpu_usage || null, memory_usage || null, error_rate || null);
    const check = db.prepare("SELECT * FROM health_checks WHERE id=?").get(result.lastInsertRowid);
    broadcast("health:updated", check);
    res.status(201).json(check);
  });

  return router;
}
