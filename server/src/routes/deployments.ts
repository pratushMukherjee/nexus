import { Router, Request, Response } from "express";
import type { DB } from "../database.js";
import { requireApiKey } from "../middleware/auth.js";

export function createDeploymentsRouter(db: DB, broadcast: (event: string, data: any) => void): Router {
  const router = Router();

  router.get("/", (req: Request, res: Response) => {
    let sql = "SELECT d.*, s.name as service_name, e.name as environment_name FROM deployments d JOIN services s ON d.service_id=s.id JOIN environments e ON d.environment_id=e.id WHERE 1=1";
    const params: any[] = [];
    if (req.query.service_id) { sql += " AND d.service_id=?"; params.push(req.query.service_id); }
    if (req.query.environment_id) { sql += " AND d.environment_id=?"; params.push(req.query.environment_id); }
    if (req.query.status) { sql += " AND d.status=?"; params.push(req.query.status); }
    sql += " ORDER BY d.created_at DESC LIMIT 50";
    const deployments = db.prepare(sql).all(...params);
    res.json(deployments);
  });

  router.post("/", requireApiKey, (req: Request, res: Response) => {
    const { service_id, environment_id, version, commit_sha, deployed_by } = req.body;
    if (!service_id || !environment_id || !version || !commit_sha || !deployed_by) {
      res.status(400).json({ error: "service_id, environment_id, version, commit_sha, deployed_by are required" });
      return;
    }
    const result = db.prepare(
      "INSERT INTO deployments (service_id, environment_id, version, commit_sha, status, deployed_by) VALUES (?, ?, ?, ?, 'IN_PROGRESS', ?)"
    ).run(service_id, environment_id, version, commit_sha, deployed_by);

    db.prepare("UPDATE deployments SET status='SUCCESS', completed_at=datetime('now') WHERE id=?").run(result.lastInsertRowid);

    const updated = db.prepare("SELECT d.*, s.name as service_name, e.name as environment_name FROM deployments d JOIN services s ON d.service_id=s.id JOIN environments e ON d.environment_id=e.id WHERE d.id=?").get(result.lastInsertRowid);
    broadcast("deployment:completed", updated);
    res.status(201).json(updated);
  });

  router.get("/latest", (_req: Request, res: Response) => {
    const latest = db.prepare(
      "SELECT d.*, s.name as service_name, e.name as environment_name FROM deployments d JOIN services s ON d.service_id=s.id JOIN environments e ON d.environment_id=e.id WHERE d.id IN (SELECT MAX(id) FROM deployments GROUP BY service_id, environment_id) ORDER BY s.name, e.promotion_order"
    ).all();
    res.json(latest);
  });

  router.get("/:id", (req: Request, res: Response) => {
    const dep = db.prepare("SELECT d.*, s.name as service_name, e.name as environment_name FROM deployments d JOIN services s ON d.service_id=s.id JOIN environments e ON d.environment_id=e.id WHERE d.id=?").get(req.params.id);
    if (!dep) { res.status(404).json({ error: "Deployment not found" }); return; }
    res.json(dep);
  });

  router.post("/:id/rollback", requireApiKey, (req: Request, res: Response) => {
    const original = db.prepare("SELECT * FROM deployments WHERE id=?").get(req.params.id) as any;
    if (!original) { res.status(404).json({ error: "Deployment not found" }); return; }
    const result = db.prepare(
      "INSERT INTO deployments (service_id, environment_id, version, commit_sha, status, deployed_by, completed_at, rollback_of) VALUES (?, ?, ?, ?, 'SUCCESS', 'rollback-bot', datetime('now'), ?)"
    ).run(original.service_id, original.environment_id, original.version, original.commit_sha, original.id);
    const rollback = db.prepare("SELECT d.*, s.name as service_name, e.name as environment_name FROM deployments d JOIN services s ON d.service_id=s.id JOIN environments e ON d.environment_id=e.id WHERE d.id=?").get(result.lastInsertRowid);
    broadcast("deployment:completed", rollback);
    res.status(201).json(rollback);
  });

  router.post("/:id/promote", requireApiKey, (req: Request, res: Response) => {
    const original = db.prepare("SELECT d.*, e.promotion_order FROM deployments d JOIN environments e ON d.environment_id=e.id WHERE d.id=?").get(req.params.id) as any;
    if (!original) { res.status(404).json({ error: "Deployment not found" }); return; }
    const nextEnv = db.prepare("SELECT * FROM environments WHERE promotion_order=?").get(original.promotion_order + 1) as any;
    if (!nextEnv) { res.status(400).json({ error: "Already at highest environment" }); return; }
    const result = db.prepare(
      "INSERT INTO deployments (service_id, environment_id, version, commit_sha, status, deployed_by, completed_at) VALUES (?, ?, ?, ?, 'SUCCESS', 'promote-bot', datetime('now'))"
    ).run(original.service_id, nextEnv.id, original.version, original.commit_sha);
    const promoted = db.prepare("SELECT d.*, s.name as service_name, e.name as environment_name FROM deployments d JOIN services s ON d.service_id=s.id JOIN environments e ON d.environment_id=e.id WHERE d.id=?").get(result.lastInsertRowid);
    res.status(201).json(promoted);
  });

  return router;
}
