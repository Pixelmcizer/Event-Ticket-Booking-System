import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { shared_enums } from "@venuza/shared";
import { env } from "@/config/env";
import { authenticate, requireRole } from "@/middleware/auth.middleware";
import { errorHandler } from "@/middleware/error.middleware";

const testApp = express();
testApp.get("/protected", authenticate, (req, res) => {
  res.json({ user: req.user });
});
testApp.get(
  "/admin-only",
  authenticate,
  requireRole(shared_enums.Role.ADMIN),
  (req, res) => {
    res.json({ user: req.user });
  },
);
testApp.use(errorHandler);

describe("auth.middleware", () => {
  it("returns 401 when Authorization header is missing", async () => {
    const res = await request(testApp).get("/protected");
    expect(res.status).toBe(401);
  });

  it("returns 401 when Authorization scheme is not Bearer", async () => {
    const res = await request(testApp)
      .get("/protected")
      .set("Authorization", "Basic abc123");
    expect(res.status).toBe(401);
  });

  it("returns 401 when Bearer token is empty", async () => {
    const res = await request(testApp)
      .get("/protected")
      .set("Authorization", "Bearer   ");
    expect(res.status).toBe(401);
  });

  it("returns 401 when JWT signature is invalid", async () => {
    const badToken = jwt.sign(
      { uid: "u1", email: "a@b.com", role: shared_enums.Role.USER },
      "wrong-secret",
    );
    const res = await request(testApp)
      .get("/protected")
      .set("Authorization", `Bearer ${badToken}`);
    expect(res.status).toBe(401);
  });

  it("returns 401 when JWT is expired", async () => {
    const expired = jwt.sign(
      { uid: "u1", email: "a@b.com", role: shared_enums.Role.USER },
      env.JWT_SECRET,
      { expiresIn: -10 },
    );
    const res = await request(testApp)
      .get("/protected")
      .set("Authorization", `Bearer ${expired}`);
    expect(res.status).toBe(401);
  });

  it("attaches req.user for valid token", async () => {
    const token = jwt.sign(
      { uid: "u1", email: "a@b.com", role: shared_enums.Role.USER },
      env.JWT_SECRET,
      { expiresIn: "15m" },
    );
    const res = await request(testApp)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({
      uid: "u1",
      email: "a@b.com",
      role: "USER",
    });
  });

  it("returns 403 when non-admin accesses admin-only route", async () => {
    const token = jwt.sign(
      { uid: "u1", email: "a@b.com", role: shared_enums.Role.USER },
      env.JWT_SECRET,
      { expiresIn: "15m" },
    );
    const res = await request(testApp)
      .get("/admin-only")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it("allows admin user onto admin-only route", async () => {
    const token = jwt.sign(
      { uid: "admin1", email: "admin@b.com", role: shared_enums.Role.ADMIN },
      env.JWT_SECRET,
      { expiresIn: "15m" },
    );
    const res = await request(testApp)
      .get("/admin-only")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe("ADMIN");
  });
});
