import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createTestApp } from "./setup.js";

const API_KEY = "nexus-dev-api-key-2024";
let app: any;

before(() => {
  const result = createTestApp();
  app = result.app;
});

describe("Deployments API", () => {
  it("should list deployments", async () => {
    const res = await request(app).get("/api/deployments");
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body));
    assert.ok(res.body.length > 0);
  });

  it("should create a deployment", async () => {
    const res = await request(app)
      .post("/api/deployments")
      .set("X-API-Key", API_KEY)
      .send({
        service_id: 1,
        environment_id: 1,
        version: "2.0.0",
        commit_sha: "abc12345",
        deployed_by: "test-user",
      });
    assert.equal(res.status, 201);
    assert.equal(res.body.version, "2.0.0");
    assert.equal(res.body.status, "SUCCESS");
  });

  it("should rollback a deployment", async () => {
    const res = await request(app)
      .post("/api/deployments/1/rollback")
      .set("X-API-Key", API_KEY);
    assert.equal(res.status, 201);
    assert.equal(res.body.rollback_of, 1);
    assert.equal(res.body.status, "SUCCESS");
  });

  it("should filter deployments by status", async () => {
    const res = await request(app).get("/api/deployments?status=SUCCESS");
    assert.equal(res.status, 200);
    for (const dep of res.body) {
      assert.equal(dep.status, "SUCCESS");
    }
  });
});
