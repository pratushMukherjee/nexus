import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createTestApp } from "./setup.js";

let app: any;

before(() => {
  const result = createTestApp();
  app = result.app;
});

describe("Alerts API", () => {
  it("should list alerts", async () => {
    const res = await request(app).get("/api/alerts");
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body));
    assert.ok(res.body.length > 0);
  });

  it("should create and acknowledge an alert", async () => {
    const create = await request(app)
      .post("/api/alerts")
      .send({
        service_id: 1,
        environment_id: 1,
        severity: "WARNING",
        title: "Test Alert",
        message: "This is a test alert",
      });
    assert.equal(create.status, 201);
    assert.equal(create.body.status, "ACTIVE");

    const ack = await request(app).put(`/api/alerts/${create.body.id}/acknowledge`);
    assert.equal(ack.status, 200);
    assert.equal(ack.body.status, "ACKNOWLEDGED");
  });

  it("should resolve an alert", async () => {
    const create = await request(app)
      .post("/api/alerts")
      .send({
        service_id: 2,
        environment_id: 2,
        severity: "CRITICAL",
        title: "Resolve Test",
        message: "Alert to be resolved",
      });

    const resolve = await request(app)
      .put(`/api/alerts/${create.body.id}/resolve`)
      .send({ resolved_by: "test-user" });
    assert.equal(resolve.status, 200);
    assert.equal(resolve.body.status, "RESOLVED");
    assert.equal(resolve.body.resolved_by, "test-user");
  });
});
