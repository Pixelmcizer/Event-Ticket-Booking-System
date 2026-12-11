import request from "supertest";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { app } from "@/app";
import { prisma } from "@/config/prisma";

jest.mock("@/config/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
    session: {
      create: jest.fn(),
    },
  },
}));

const mockPrisma = prisma as unknown as {
  user: {
    findUnique: jest.Mock;
  };
  session: {
    create: jest.Mock;
  };
};

describe("POST /api/auth/login", () => {
  it("authenticates valid credentials, creates session, and returns 200 + JWT", async () => {
    const passwordHash = await bcrypt.hash("Password123!", 10);
    mockPrisma.user.findUnique.mockResolvedValue({
      uid: "user-uid-123",
      email: "alice@example.com",
      password: passwordHash,
      role: "USER",
      deletedAt: null,
    });
    mockPrisma.session.create.mockResolvedValue({ id: "session-1" });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "  Alice@Example.com ", password: "Password123!" });

    expect(res.status).toBe(200);
    expect(res.body.result).toBe(true);
    expect(res.body.payload.user).toEqual({
      uid: "user-uid-123",
      email: "alice@example.com",
      role: "USER",
    });
    expect(typeof res.body.payload.accessToken).toBe("string");

    const decoded = jwt.decode(res.body.payload.accessToken) as {
      uid: string;
      email: string;
      role: string;
    };
    expect(decoded.uid).toBe("user-uid-123");
    expect(decoded.role).toBe("USER");
    expect(mockPrisma.session.create).toHaveBeenCalledTimes(1);
  });

  it("returns 401 when user does not exist", async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "missing@example.com", password: "Password123!" });

    expect(res.status).toBe(401);
    expect(res.body.result).toBe(false);
    expect(mockPrisma.session.create).not.toHaveBeenCalled();
  });

  it("returns 401 when password is incorrect", async () => {
    const passwordHash = await bcrypt.hash("Password123!", 10);
    mockPrisma.user.findUnique.mockResolvedValue({
      uid: "user-uid-123",
      email: "alice@example.com",
      password: passwordHash,
      role: "USER",
      deletedAt: null,
    });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "alice@example.com", password: "WrongPassword" });

    expect(res.status).toBe(401);
    expect(res.body.result).toBe(false);
    expect(mockPrisma.session.create).not.toHaveBeenCalled();
  });

  it("returns 400 when email is invalid or password is empty", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "bad-email", password: "" });

    expect(res.status).toBe(400);
    expect(res.body.result).toBe(false);
    expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
  });
});
