import { Router, Request, Response } from "express";
import type { DB } from "../database.js";

export function createAlertsRouter(db: DB, broadcast: (event: string, data: any) => void): Router {
  const router = Router();

  router.get("/", (req: Request, res: Response) => {
    let sql = "SELECT a.*, s.name as service_name, e.name as environment_name FROM alerts a JOIN services s ON a.service_id=s.id JOIN environments e ON a.environment_id=e.id WHERE 1=1";
    const params: any[] = [];
    if (req.query.status) { sql += " AND a.status=?"; params.push(req.query.status); }
    if (req.query.severity) { sql += " AND a.severity=?"; params.push(req.query.severity); }
    if (req.query.service_id) { sql += " AND a.service_id=?"; params.push(req.query.service_id); }
    sql += " ORDER BY a.triggered_at DESC";
    res.json(db.prepare(sql).all(...params));
  });

  router.post("/", (req: Request, res: Response) => {
    const { service_id, environment_id, severity, title, message } = req.body;
    if (!service_id || !environment_id || !severity || !title || !message) {
      res.status(400).json({ error: "service_id, environment_id, severity, title, message required" });
      return;
    }
    const result = db.prepare(
      "INSERT INTO alerts (service_id, environment_id, severity, title, message) VALUES (?, ?, ?, ?, ?)"
    ).run(service_id, environment_id, severity, title, message);
    const alert = db.prepare("SELECT a.*, s.name as service_name, e.name as environment_name FROM alerts a JOIN services s ON a.service_id=s.id JOIN environments e ON a.environment_id=e.id WHERE a.id=?").get(result.lastInsertRowid);
    broadcast("alert:triggered", alert);
    res.status(201).json(alert);
  });

  router.put("/:id/acknowledge", (req: Request, res: Response) => {
    const result = db.prepare("UPDATE alerts SET status='ACKNOWLEDGED' WHERE id=? AND status='ACTIVE'").run(req.params.id);
    if (result.changes === 0) { res.status(404).json({ error: "Alert not found or not active" }); return; }
    const alert = db.prepare("SELECT * FROM alerts WHERE id=?").get(req.params.id);
    res.json(alert);
  });

  router.put("/:id/resolve", (req: Request, res: Response) => {
    const resolved_by = req.body?.resolved_by || "system";
    const result = db.prepare("UPDATE alerts SET status='RESOLVED', resolved_at=datetime('now'), resolved_by=? WHERE id=? AND status IN ('ACTIVE','ACKNOWLEDGED')").run(resolved_by, req.params.id);
    if (result.changes === 0) { res.status(404).json({ error: "Alert not found or already resolved" }); return; }
    const alert = db.prepare("SELECT * FROM alerts WHERE id=?").get(req.params.id);
    broadcast("alert:resolved", alert);
    res.json(alert);
  });

  return router;
}
