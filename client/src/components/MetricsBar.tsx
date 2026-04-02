import React from "react";
import type { MetricsSummary } from "../types";

interface Props { metrics: MetricsSummary; }

export function MetricsBar({ metrics }: Props) {
  return (
    <div className="metrics-bar">
      <div className="metric-card">
        <div className="value">{metrics.totalServices}</div>
        <div className="label">Total Services</div>
      </div>
      <div className="metric-card">
        <div className="value">{metrics.deployments.successRate}%</div>
        <div className="label">Deploy Success Rate</div>
      </div>
      <div className="metric-card">
        <div className="value" style={{ color: "#3fb950" }}>{metrics.health.healthy}</div>
        <div className="label">Healthy Services</div>
      </div>
      <div className="metric-card">
        <div className="value" style={{ color: metrics.alerts.critical > 0 ? "#f85149" : "#3fb950" }}>
          {metrics.alerts.active}
        </div>
        <div className="label">Active Alerts</div>
      </div>
    </div>
  );
}
