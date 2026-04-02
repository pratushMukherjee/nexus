import React from "react";
import type { Alert } from "../types";

interface Props { alerts: Alert[]; }

export function AlertPanel({ alerts }: Props) {
  if (alerts.length === 0) return <p style={{ color: "#8b949e" }}>No active alerts</p>;

  return (
    <div>
      {alerts.map(a => (
        <div key={a.id} className="alert-item">
          <div>
            <span className={`badge ${a.severity}`}>{a.severity}</span>
            <span className="title" style={{ marginLeft: 8 }}>{a.title}</span>
            <div className="meta">{a.service_name} &middot; {a.environment_name}</div>
          </div>
          <span className="meta">{a.status}</span>
        </div>
      ))}
    </div>
  );
}
