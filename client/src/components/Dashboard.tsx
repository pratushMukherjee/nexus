import React from "react";
import type { Service, Deployment, HealthCheck, Alert, MetricsSummary, Environment } from "../types";
import { ServiceGrid } from "./ServiceGrid";
import { DeploymentList } from "./DeploymentList";
import { AlertPanel } from "./AlertPanel";
import { MetricsBar } from "./MetricsBar";

interface Props {
  services: Service[];
  deployments: Deployment[];
  healthChecks: HealthCheck[];
  alerts: Alert[];
  metrics: MetricsSummary | null;
  environments: Environment[];
  selectedEnv: string;
  onSelectEnv: (env: string) => void;
  onRefresh: () => void;
}

export function Dashboard({ services, deployments, healthChecks, alerts, metrics, environments, selectedEnv, onSelectEnv, onRefresh }: Props) {
  return (
    <div className="dashboard">
      <div className="header">
        <h1>Nexus</h1>
        <div className="env-tabs">
          <button className={selectedEnv === "all" ? "active" : ""} onClick={() => onSelectEnv("all")}>All</button>
          {environments.map(e => (
            <button key={e.id} className={selectedEnv === e.name ? "active" : ""} onClick={() => onSelectEnv(e.name)}>{e.name}</button>
          ))}
        </div>
        <button className="refresh-btn" onClick={onRefresh}>Refresh</button>
      </div>

      {metrics && <MetricsBar metrics={metrics} />}

      <div className="panel" style={{ marginBottom: 16 }}>
        <h2>Services</h2>
        <ServiceGrid services={services} healthChecks={healthChecks} selectedEnv={selectedEnv} />
      </div>

      <div className="grid">
        <div className="panel">
          <h2>Recent Deployments</h2>
          <DeploymentList deployments={deployments} selectedEnv={selectedEnv} />
        </div>
        <div className="panel">
          <h2>Active Alerts</h2>
          <AlertPanel alerts={alerts.filter(a => a.status !== "RESOLVED")} />
        </div>
      </div>
    </div>
  );
}
