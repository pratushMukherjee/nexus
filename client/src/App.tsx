import React, { useEffect, useState } from "react";
import { api } from "./api";
import type { Service, Deployment, HealthCheck, Alert, MetricsSummary, Environment } from "./types";
import { Dashboard } from "./components/Dashboard";

export default function App() {
  const [services, setServices] = useState<Service[]>([]);
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [healthChecks, setHealthChecks] = useState<HealthCheck[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [metrics, setMetrics] = useState<MetricsSummary | null>(null);
  const [environments, setEnvironments] = useState<Environment[]>([]);
  const [selectedEnv, setSelectedEnv] = useState<string>("all");

  const loadData = async () => {
    const [svc, dep, hc, al, met, env] = await Promise.all([
      api.getServices(),
      api.getDeployments(),
      api.getHealthServices(),
      api.getAlerts(),
      api.getMetrics(),
      api.getEnvironments(),
    ]);
    setServices(svc);
    setDeployments(dep);
    setHealthChecks(hc);
    setAlerts(al);
    setMetrics(met);
    setEnvironments(env);
  };

  useEffect(() => { loadData(); }, []);

  return (
    <Dashboard
      services={services}
      deployments={deployments}
      healthChecks={healthChecks}
      alerts={alerts}
      metrics={metrics}
      environments={environments}
      selectedEnv={selectedEnv}
      onSelectEnv={setSelectedEnv}
      onRefresh={loadData}
    />
  );
}
