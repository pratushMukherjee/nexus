const BASE = "/api";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`GET ${path}: ${res.status}`);
  return res.json();
}

async function post<T>(path: string, body: any): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-API-Key": "nexus-dev-api-key-2024" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`POST ${path}: ${res.status}`);
  return res.json();
}

async function put<T>(path: string, body?: any): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", "X-API-Key": "nexus-dev-api-key-2024" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`PUT ${path}: ${res.status}`);
  return res.json();
}

import type { Service, Deployment, Environment, HealthCheck, Alert, MetricsSummary } from "./types";

export const api = {
  getServices: () => get<Service[]>("/services"),
  getDeployments: () => get<Deployment[]>("/deployments"),
  getEnvironments: () => get<Environment[]>("/environments"),
  getHealthOverview: () => get<any>("/health"),
  getHealthServices: () => get<HealthCheck[]>("/health/services"),
  getAlerts: (status?: string) => get<Alert[]>(`/alerts${status ? `?status=${status}` : ""}`),
  getMetrics: () => get<MetricsSummary>("/metrics/summary"),
  rollbackDeployment: (id: number) => post<Deployment>(`/deployments/${id}/rollback`, {}),
  acknowledgeAlert: (id: number) => put<Alert>(`/alerts/${id}/acknowledge`),
  resolveAlert: (id: number) => put<Alert>(`/alerts/${id}/resolve`, { resolved_by: "dashboard-user" }),
};
