import React from "react";
import type { Deployment } from "../types";

interface Props { deployments: Deployment[]; }

const STATUS_COLORS: Record<string, string> = {
  SUCCESS: "#238636",
  FAILED: "#da3633",
  IN_PROGRESS: "#1f6feb",
  PENDING: "#484f58",
};

export function DeploymentTimeline({ deployments }: Props) {
  const recent = deployments.slice(0, 20);

  return (
    <div style={{ display: "flex", gap: 2, height: 32, alignItems: "flex-end" }}>
      {recent.map((d, i) => (
        <div
          key={d.id}
          title={`${d.service_name} v${d.version} - ${d.status}`}
          style={{
            flex: 1,
            height: `${60 + Math.random() * 40}%`,
            background: STATUS_COLORS[d.status] || "#484f58",
            borderRadius: 2,
            minWidth: 4,
          }}
        />
      ))}
    </div>
  );
}
