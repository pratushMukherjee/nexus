import { Router, Request, Response } from "express";
import type { DB } from "../database.js";

export function createEnvironmentsRouter(db: DB): Router {
  const router = Router();

  router.get("/", (_req: Request, res: Response) => {
    const envs = db.prepare("SELECT * FROM environments ORDER BY promotion_order").all();
    res.json(envs);
  });

  router.post("/", (req: Request, res: Response) => {
    const { name, description, promotion_order } = req.body;
    if (!name || promotion_order === undefined) {
      res.status(400).json({ error: "name and promotion_order are required" });
      return;
    }
    const result = db.prepare("INSERT INTO environments (name, description, promotion_order) VALUES (?, ?, ?)").run(name, description || null, promotion_order);
    const env = db.prepare("SELECT * FROM environments WHERE id = ?").get(result.lastInsertRowid);
    res.status(201).json(env);
  });

  return router;
}
