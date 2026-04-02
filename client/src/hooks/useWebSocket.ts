import { useEffect, useRef, useState, useCallback } from "react";

export function useWebSocket(url: string) {
  const ws = useRef<WebSocket | null>(null);
  const [lastEvent, setLastEvent] = useState<{ event: string; data: any } | null>(null);
  const [connected, setConnected] = useState(false);

  const connect = useCallback(() => {
    try {
      ws.current = new WebSocket(url);
      ws.current.onopen = () => setConnected(true);
      ws.current.onclose = () => {
        setConnected(false);
        setTimeout(connect, 3000);
      };
      ws.current.onmessage = (msg) => {
        try {
          const parsed = JSON.parse(msg.data);
          setLastEvent(parsed);
        } catch {}
      };
    } catch {}
  }, [url]);

  useEffect(() => {
    connect();
    return () => { ws.current?.close(); };
  }, [connect]);

  return { lastEvent, connected };
}
