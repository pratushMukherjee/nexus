import { DatabaseSync } from "node:sqlite";
import { config } from "./config.js";

export type DB = DatabaseSync;

let db: DB;

export function getDatabase(dbPath?: string): DB {
  if (!db) {
    db = new DatabaseSync(dbPath || config.dbPath);
    db.exec("PRAGMA journal_mode = WAL");
    db.exec("PRAGMA foreign_keys = ON");
    initSchema(db);
  }
  return db;
}

export function createTestDatabase(): DB {
  const testDb = new DatabaseSync(":memory:");
  testDb.exec("PRAGMA foreign_keys = ON");
  initSchema(testDb);
  return testDb;
}

function initSchema(database: DB): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS environments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      promotion_order INTEGER NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      repository_url TEXT,
      team_owner TEXT NOT NULL,
      language TEXT NOT NULL,
      port INTEGER,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS deployments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      service_id INTEGER NOT NULL REFERENCES services(id),
      environment_id INTEGER NOT NULL REFERENCES environments(id),
      version TEXT NOT NULL,
      commit_sha TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      deployed_by TEXT NOT NULL,
      started_at TEXT DEFAULT (datetime('now')),
      completed_at TEXT,
      rollback_of INTEGER REFERENCES deployments(id),
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_dep_service ON deployments(service_id);
    CREATE INDEX IF NOT EXISTS idx_dep_env ON deployments(environment_id);
    CREATE INDEX IF NOT EXISTS idx_dep_status ON deployments(status);

    CREATE TABLE IF NOT EXISTS health_checks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      service_id INTEGER NOT NULL REFERENCES services(id),
      environment_id INTEGER NOT NULL REFERENCES environments(id),
      status TEXT NOT NULL,
      response_time_ms INTEGER,
      cpu_usage REAL,
      memory_usage REAL,
      error_rate REAL,
      checked_at TEXT DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_hc_svc_env ON health_checks(service_id, environment_id);
    CREATE INDEX IF NOT EXISTS idx_hc_checked ON health_checks(checked_at);

    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      service_id INTEGER NOT NULL REFERENCES services(id),
      environment_id INTEGER NOT NULL REFERENCES environments(id),
      severity TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      triggered_at TEXT DEFAULT (datetime('now')),
      resolved_at TEXT,
      resolved_by TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_alert_status ON alerts(status);
    CREATE INDEX IF NOT EXISTS idx_alert_severity ON alerts(severity);
  `);
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = undefined as any;
  }
}
