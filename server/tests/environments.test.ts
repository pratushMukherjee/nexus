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

describe("Environments API", () => {
  it("should list environments in order", async () => {
    const res = await request(app).get("/api/environments");
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 3);
    assert.equal(res.body[0].name, "dev");
    assert.equal(res.body[2].name, "production");
  });

  it("should promote a deployment to next environment", async () => {
    const deps = await request(app).get("/api/deployments?environment_id=1");
    const devDep = deps.body[0];
    const res = await request(app)
      .post(`/api/deployments/${devDep.id}/promote`)
      .set("X-API-Key", API_KEY);
    assert.equal(res.status, 201);
    assert.equal(res.body.environment_name, "staging");
  });
});
