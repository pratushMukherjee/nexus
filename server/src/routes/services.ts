import { Router, Request, Response } from "express";
import type { DB } from "../database.js";
import { requireApiKey } from "../middleware/auth.js";

export function createServicesRouter(db: DB): Router {
  const router = Router();

  router.get("/", (_req: Request, res: Response) => {
    const services = db.prepare("SELECT * FROM services ORDER BY name").all();
    res.json(services);
  });

  router.post("/", requireApiKey, (req: Request, res: Response) => {
    const { name, description, repository_url, team_owner, language, port } = req.body;
    if (!name || !team_owner || !language) {
      res.status(400).json({ error: "name, team_owner, and language are required" });
      return;
    }
    const result = db.prepare(
      "INSERT INTO services (name, description, repository_url, team_owner, language, port) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(name, description || null, repository_url || null, team_owner, language, port || null);
    const service = db.prepare("SELECT * FROM services WHERE id = ?").get(result.lastInsertRowid);
    res.status(201).json(service);
  });

  router.get("/:id", (req: Request, res: Response) => {
    const service = db.prepare("SELECT * FROM services WHERE id = ?").get(req.params.id);
    if (!service) { res.status(404).json({ error: "Service not found" }); return; }
    res.json(service);
  });

  router.put("/:id", requireApiKey, (req: Request, res: Response) => {
    const existing = db.prepare("SELECT * FROM services WHERE id = ?").get(req.params.id);
    if (!existing) { res.status(404).json({ error: "Service not found" }); return; }
    const { name, description, repository_url, team_owner, language, port } = req.body;
    db.prepare(
      "UPDATE services SET name=COALESCE(?,name), description=COALESCE(?,description), repository_url=COALESCE(?,repository_url), team_owner=COALESCE(?,team_owner), language=COALESCE(?,language), port=COALESCE(?,port), updated_at=datetime('now') WHERE id=?"
    ).run(name, description, repository_url, team_owner, language, port, req.params.id);
    const updated = db.prepare("SELECT * FROM services WHERE id = ?").get(req.params.id);
    res.json(updated);
  });

  router.delete("/:id", requireApiKey, (req: Request, res: Response) => {
    const result = db.prepare("DELETE FROM services WHERE id = ?").run(req.params.id);
    if (result.changes === 0) { res.status(404).json({ error: "Service not found" }); return; }
    res.json({ detail: "Service deleted" });
  });

  return router;
}
