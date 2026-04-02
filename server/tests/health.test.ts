import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createTestApp } from "./setup.js";

let app: any;

before(() => {
  const result = createTestApp();
  app = result.app;
});

describe("Health API", () => {
  it("should return health overview", async () => {
    const res = await request(app).get("/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.total_services, 8);
    assert.equal(typeof res.body.healthy, "number");
  });

  it("should record a health check", async () => {
    const res = await request(app)
      .post("/api/health/check")
      .send({
        service_id: 1,
        environment_id: 1,
        status: "HEALTHY",
        response_time_ms: 120,
        cpu_usage: 45.2,
        memory_usage: 60.1,
        error_rate: 0.5,
      });
    assert.equal(res.status, 201);
    assert.equal(res.body.status, "HEALTHY");
    assert.equal(res.body.response_time_ms, 120);
  });
});
