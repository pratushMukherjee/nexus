import React from "react";
import type { Deployment } from "../types";

interface Props {
  deployments: Deployment[];
  selectedEnv: string;
}

export function DeploymentList({ deployments, selectedEnv }: Props) {
  const filtered = selectedEnv === "all" ? deployments : deployments.filter(d => d.environment_name === selectedEnv);

  return (
    <table>
      <thead>
        <tr><th>Service</th><th>Version</th><th>Env</th><th>Status</th><th>By</th></tr>
      </thead>
      <tbody>
        {filtered.slice(0, 15).map(d => (
          <tr key={d.id}>
            <td>{d.service_name}</td>
            <td>{d.version}</td>
            <td>{d.environment_name}</td>
            <td><span className={`badge ${d.status}`}>{d.status}</span></td>
            <td>{d.deployed_by}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
