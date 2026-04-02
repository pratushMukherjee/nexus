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

describe("Services API", () => {
  it("should list all services", async () => {
    const res = await request(app).get("/api/services");
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body));
    assert.equal(res.body.length, 8);
  });

  it("should create a new service", async () => {
    const res = await request(app)
      .post("/api/services")
      .set("X-API-Key", API_KEY)
      .send({ name: "test-service", team_owner: "testing", language: "rust", port: 9000 });
    assert.equal(res.status, 201);
    assert.equal(res.body.name, "test-service");
    assert.equal(res.body.language, "rust");
  });

  it("should get a service by id", async () => {
    const res = await request(app).get("/api/services/1");
    assert.equal(res.status, 200);
    assert.equal(res.body.name, "auth-service");
  });

  it("should reject create without API key", async () => {
    const res = await request(app)
      .post("/api/services")
      .send({ name: "bad-service", team_owner: "x", language: "x" });
    assert.equal(res.status, 401);
  });
});
