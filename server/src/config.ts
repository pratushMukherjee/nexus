export const config = {
  port: parseInt(process.env.PORT || "3001"),
  dbPath: process.env.DB_PATH || "nexus.db",
  apiKey: process.env.API_KEY || "nexus-dev-api-key-2024",
  wsPort: parseInt(process.env.WS_PORT || "3002"),
};
