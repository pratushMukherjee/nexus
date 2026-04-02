import type { DB } from "./database.js";
import { getDatabase } from "./database.js";

const ENVIRONMENTS = [
  { name: "dev", description: "Development environment", promotion_order: 1 },
  { name: "staging", description: "Staging / QA environment", promotion_order: 2 },
  { name: "production", description: "Production environment", promotion_order: 3 },
];

const SERVICES = [
  { name: "auth-service", description: "Authentication & authorization", repository_url: "https://github.com/org/auth-service", team_owner: "platform", language: "java", port: 8001 },
  { name: "user-service", description: "User management", repository_url: "https://github.com/org/user-service", team_owner: "platform", language: "python", port: 8002 },
  { name: "payment-gateway", description: "Payment processing", repository_url: "https://github.com/org/payment-gateway", team_owner: "payments", language: "java", port: 8003 },
  { name: "notification-service", description: "Email & push notifications", repository_url: "https://github.com/org/notification-service", team_owner: "platform", language: "typescript", port: 8004 },
  { name: "analytics-engine", description: "Data analytics pipeline", repository_url: "https://github.com/org/analytics-engine", team_owner: "data", language: "python", port: 8005 },
  { name: "search-service", description: "Full-text search", repository_url: "https://github.com/org/search-service", team_owner: "data", language: "go", port: 8006 },
  { name: "api-gateway", description: "API gateway & routing", repository_url: "https://github.com/org/api-gateway", team_owner: "platform", language: "typescript", port: 8007 },
  { name: "ml-pipeline", description: "Machine learning pipeline", repository_url: "https://github.com/org/ml-pipeline", team_owner: "data", language: "python", port: 8008 },
];

function randomSha(): string {
  return Array.from({ length: 8 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
}

export function seedDatabase(db: DB): void {
  const existing = db.prepare("SELECT COUNT(*) as count FROM environments").get() as any;
  if (existing.count > 0) return;

  const insertEnv = db.prepare("INSERT INTO environments (name, description, promotion_order) VALUES (?, ?, ?)");
  for (const env of ENVIRONMENTS) {
    insertEnv.run(env.name, env.description, env.promotion_order);
  }

  const insertService = db.prepare("INSERT INTO services (name, description, repository_url, team_owner, language, port) VALUES (?, ?, ?, ?, ?, ?)");
  for (const svc of SERVICES) {
    insertService.run(svc.name, svc.description, svc.repository_url, svc.team_owner, svc.language, svc.port);
  }

  const insertDeploy = db.prepare("INSERT INTO deployments (service_id, environment_id, version, commit_sha, status, deployed_by, started_at, completed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  const statuses = ["SUCCESS", "SUCCESS", "SUCCESS", "SUCCESS", "FAILED", "IN_PROGRESS"];
  const deployers = ["ci-bot", "jane.doe", "john.smith", "deploy-bot"];
  const now = Date.now();

  for (let i = 0; i < 24; i++) {
    const svcId = (i % 8) + 1;
    const envId = (i % 3) + 1;
    const major = 1 + Math.floor(i / 8);
    const minor = i % 8;
    const version = `${major}.${minor}.${Math.floor(Math.random() * 10)}`;
    const status = statuses[i % statuses.length];
    const deployer = deployers[i % deployers.length];
    const started = new Date(now - (24 - i) * 3600000).toISOString().replace("T", " ").slice(0, 19);
    const completed = status === "IN_PROGRESS" ? null : new Date(now - (24 - i) * 3600000 + 120000).toISOString().replace("T", " ").slice(0, 19);
    insertDeploy.run(svcId, envId, version, randomSha(), status, deployer, started, completed);
  }

  const insertHealth = db.prepare("INSERT INTO health_checks (service_id, environment_id, status, response_time_ms, cpu_usage, memory_usage, error_rate) VALUES (?, ?, ?, ?, ?, ?, ?)");
  const healthStatuses = ["HEALTHY", "HEALTHY", "HEALTHY", "DEGRADED", "UNHEALTHY"];
  for (let svcId = 1; svcId <= 8; svcId++) {
    for (let envId = 1; envId <= 3; envId++) {
      const status = healthStatuses[Math.floor(Math.random() * healthStatuses.length)];
      const responseTime = 50 + Math.floor(Math.random() * 450);
      const cpu = 10 + Math.random() * 80;
      const mem = 20 + Math.random() * 70;
      const errorRate = status === "HEALTHY" ? Math.random() * 2 : 5 + Math.random() * 20;
      insertHealth.run(svcId, envId, status, responseTime, +cpu.toFixed(1), +mem.toFixed(1), +errorRate.toFixed(2));
    }
  }

  const insertAlert = db.prepare("INSERT INTO alerts (service_id, environment_id, severity, title, message, status) VALUES (?, ?, ?, ?, ?, ?)");
  insertAlert.run(3, 3, "CRITICAL", "High error rate", "Payment gateway error rate exceeded 15% threshold", "ACTIVE");
  insertAlert.run(5, 2, "WARNING", "Memory usage high", "Analytics engine memory at 92% in staging", "ACTIVE");
  insertAlert.run(1, 3, "WARNING", "Response time degraded", "Auth service p99 latency above 500ms", "ACKNOWLEDGED");
  insertAlert.run(6, 1, "INFO", "Deployment pending", "Search service deployment queued for dev", "ACTIVE");
  insertAlert.run(2, 3, "CRITICAL", "Health check failing", "User service failing health checks in production", "RESOLVED");
}

// Run directly when invoked as a script
if (process.argv[1]?.includes("seed")) {
  const db = getDatabase();
  seedDatabase(db);
  console.log("Database seeded successfully.");
}
