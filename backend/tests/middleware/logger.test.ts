import request from "supertest";
import { app } from "@/app";

describe("requestLogger middleware", () => {
  it("sets x-request-id header when none is provided", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(typeof res.headers["x-request-id"]).toBe("string");
    expect(res.headers["x-request-id"].length).toBeGreaterThan(0);
  });

  it("preserves incoming x-request-id header", async () => {
    const res = await request(app)
      .get("/health")
      .set("x-request-id", "req-custom-123");

    expect(res.status).toBe(200);
    expect(res.headers["x-request-id"]).toBe("req-custom-123");
  });
});
