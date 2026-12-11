import request from "supertest";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { app } from "@/app";
import { prisma } from "@/config/prisma";

jest.mock("@/config/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    session: {
      create: jest.fn(),
    },
  },
}));

const mockPrisma = prisma as unknown as {
  user: {
    findUnique: jest.Mock;
    create: jest.Mock;
  };
  session: {
    create: jest.Mock;
  };
};

describe("POST /api/auth/register", () => {
  it("registers a new user with hashed password, creates session, and returns 201 + JWT", async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);
    mockPrisma.user.create.mockResolvedValue({
      uid: "user-uid-123",
      email: "alice@example.com",
      role: "USER",
    });
    mockPrisma.session.create.mockResolvedValue({ id: "session-1" });

    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "  Alice@Example.com ", password: "Password123!" });

    expect(res.status).toBe(201);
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

    const createArgs = mockPrisma.user.create.mock.calls[0][0];
    expect(createArgs.data.email).toBe("alice@example.com");
    expect(createArgs.data.password).not.toBe("Password123!");
    expect(await bcrypt.compare("Password123!", createArgs.data.password)).toBe(
      true,
    );
    expect(mockPrisma.session.create).toHaveBeenCalledTimes(1);
  });

  it("returns 409 when email is already registered", async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      uid: "existing-uid",
      email: "alice@example.com",
      deletedAt: null,
    });

    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "alice@example.com", password: "Password123!" });

    expect(res.status).toBe(409);
    expect(res.body.result).toBe(false);
    expect(mockPrisma.user.create).not.toHaveBeenCalled();
  });

  it("returns 400 when email is invalid or password is too short", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "not-an-email", password: "123" });

    expect(res.status).toBe(400);
    expect(res.body.result).toBe(false);
    expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
  });
});
