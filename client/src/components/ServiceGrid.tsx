import React from "react";
import type { Service, HealthCheck } from "../types";

interface Props {
  services: Service[];
  healthChecks: HealthCheck[];
  selectedEnv: string;
}

export function ServiceGrid({ services, healthChecks, selectedEnv }: Props) {
  const getHealth = (serviceId: number): string => {
    const checks = healthChecks.filter(h => h.service_id === serviceId && (selectedEnv === "all" || h.environment_name === selectedEnv));
    if (checks.length === 0) return "UNKNOWN";
    if (checks.some(c => c.status === "UNHEALTHY")) return "UNHEALTHY";
    if (checks.some(c => c.status === "DEGRADED")) return "DEGRADED";
    return "HEALTHY";
  };

  return (
    <div className="service-grid">
      {services.map(svc => {
        const health = getHealth(svc.id);
        return (
          <div key={svc.id} className="service-card">
            <div><span className={`status-dot ${health}`} /><span className="name">{svc.name}</span></div>
            <div className="lang">{svc.language} &middot; {svc.team_owner}</div>
          </div>
        );
      })}
    </div>
  );
}
