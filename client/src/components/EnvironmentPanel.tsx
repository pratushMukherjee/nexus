import React from "react";
import type { Environment, Deployment } from "../types";

interface Props {
  environments: Environment[];
  deployments: Deployment[];
  selectedEnv: string;
  onSelectEnv: (env: string) => void;
}

export function EnvironmentPanel({ environments, deployments, selectedEnv, onSelectEnv }: Props) {
  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        {environments.map(e => (
          <button
            key={e.id}
            className={`btn ${selectedEnv === e.name ? "active" : ""}`}
            onClick={() => onSelectEnv(e.name)}
            style={selectedEnv === e.name ? { background: "#1f6feb", color: "#fff" } : {}}
          >
            {e.name} ({deployments.filter(d => d.environment_name === e.name).length})
          </button>
        ))}
      </div>
    </div>
  );
}
