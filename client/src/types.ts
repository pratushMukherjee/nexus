export interface Service {
  id: number;
  name: string;
  description: string;
  repository_url: string;
  team_owner: string;
  language: string;
  port: number;
}

export interface Deployment {
  id: number;
  service_id: number;
  environment_id: number;
  version: string;
  commit_sha: string;
  status: "PENDING" | "IN_PROGRESS" | "SUCCESS" | "FAILED" | "ROLLED_BACK";
  deployed_by: string;
  started_at: string;
  completed_at: string | null;
  service_name: string;
  environment_name: string;
  rollback_of: number | null;
}

export interface Environment {
  id: number;
  name: string;
  description: string;
  promotion_order: number;
}

export interface HealthCheck {
  id: number;
  service_id: number;
  environment_id: number;
  status: "HEALTHY" | "DEGRADED" | "UNHEALTHY" | "UNKNOWN";
  response_time_ms: number;
  cpu_usage: number;
  memory_usage: number;
  error_rate: number;
  service_name: string;
  environment_name: string;
}

export interface Alert {
  id: number;
  service_id: number;
  environment_id: number;
  severity: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  message: string;
  status: "ACTIVE" | "ACKNOWLEDGED" | "RESOLVED";
  triggered_at: string;
  resolved_at: string | null;
  service_name: string;
  environment_name: string;
}

export interface MetricsSummary {
  totalServices: number;
  deployments: { total: number; success: number; failed: number; inProgress: number; successRate: number };
  health: { healthy: number; degraded: number; unhealthy: number; avgResponseTime: number };
  alerts: { active: number; critical: number; warning: number };
}
