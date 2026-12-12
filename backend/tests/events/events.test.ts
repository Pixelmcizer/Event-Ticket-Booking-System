import jwt from "jsonwebtoken";
import request from "supertest";
import { shared_enums } from "@venuza/shared";
import { app } from "@/app";
import { env } from "@/config/env";
import { prisma } from "@/config/prisma";

jest.mock("@/config/prisma", () => ({
  prisma: {
    eventType: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
    },
    event: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  },
}));

const mockPrisma = prisma as unknown as {
  eventType: {
    findMany: jest.Mock;
    findFirst: jest.Mock;
    create: jest.Mock;
  };
  event: {
    findMany: jest.Mock;
    findFirst: jest.Mock;
    findUnique: jest.Mock;
    create: jest.Mock;
    update: jest.Mock;
  };
};

const TYPE_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_TYPE_ID = "22222222-2222-4222-8222-222222222222";
const EVENT_ID = "33333333-3333-4333-8333-333333333333";

function makeToken(role: shared_enums.Role) {
  return jwt.sign(
    { uid: `${role.toLowerCase()}-1`, email: `${role}@test.com`, role },
    env.JWT_SECRET,
    { expiresIn: "15m" },
  );
}

const adminToken = makeToken(shared_enums.Role.ADMIN);
const userToken = makeToken(shared_enums.Role.USER);

function sampleEvent(overrides: Record<string, unknown> = {}) {
  const future = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const now = new Date();
  return {
    eventID: EVENT_ID,
    eventCode: "EVT-001",
    eventName: "Rock Fest",
    venue: "Madison Square Garden",
    ticketPrice: "99.50",
    totalTicket: 100,
    availableTicket: 80,
    eventTypeId: TYPE_ID,
    eventStartAt: future,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    eventType: { eventTypeId: TYPE_ID, eventType: "Concert" },
    ...overrides,
  };
}

describe("Events & EventTypes API", () => {
  describe("EventTypes endpoints", () => {
    it("GET /api/event-types returns 401 without token", async () => {
      const res = await request(app).get("/api/event-types");
      expect(res.status).toBe(401);
    });

    it("GET /api/event-types returns active categories for authenticated user", async () => {
      const now = new Date();
      mockPrisma.eventType.findMany.mockResolvedValue([
        { eventTypeId: TYPE_ID, eventType: "Concert", createdAt: now, updatedAt: now },
      ]);

      const res = await request(app)
        .get("/api/event-types")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.payload).toHaveLength(1);
      expect(res.body.payload[0].eventType).toBe("Concert");
    });

    it("POST /api/event-types returns 403 for non-admin user", async () => {
      const res = await request(app)
        .post("/api/event-types")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ eventType: "Sports" });
      expect(res.status).toBe(403);
    });

    it("POST /api/event-types creates category for admin", async () => {
      const now = new Date();
      mockPrisma.eventType.findFirst.mockResolvedValue(null);
      mockPrisma.eventType.create.mockResolvedValue({
        eventTypeId: TYPE_ID,
        eventType: "Sports",
        createdAt: now,
        updatedAt: now,
      });

      const res = await request(app)
        .post("/api/event-types")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ eventType: "Sports" });

      expect(res.status).toBe(201);
      expect(res.body.payload.eventType).toBe("Sports");
    });

    it("POST /api/event-types returns 409 for duplicate category", async () => {
      mockPrisma.eventType.findFirst.mockResolvedValue({
        eventTypeId: TYPE_ID,
        eventType: "Sports",
      });

      const res = await request(app)
        .post("/api/event-types")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ eventType: "sports" });

      expect(res.status).toBe(409);
    });
  });

  describe("POST /api/events (Admin only)", () => {
    const validBody = {
      eventCode: "CON-2026",
      eventName: "Summer Sound",
      venue: "Arena One",
      eventTypeId: TYPE_ID,
      eventStartAt: new Date(Date.now() + 86400000).toISOString(),
      ticketPrice: 49.99,
      totalTicket: 200,
    };

    it("returns 401 when unauthenticated", async () => {
      const res = await request(app).post("/api/events").send(validBody);
      expect(res.status).toBe(401);
    });

    it("returns 403 when non-admin tries to create event", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${userToken}`)
        .send(validBody);
      expect(res.status).toBe(403);
    });

    it("returns 400 when required fields are missing or invalid", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ eventCode: "A", totalTicket: 0, ticketPrice: -5 });
      expect(res.status).toBe(400);
    });

    it("returns 400 when totalTicket is fractional", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ ...validBody, totalTicket: 10.5 });
      expect(res.status).toBe(400);
    });

    it("returns 409 when eventCode already exists", async () => {
      mockPrisma.event.findUnique.mockResolvedValue(sampleEvent());

      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validBody);

      expect(res.status).toBe(409);
    });

    it("returns 404 when eventTypeId does not exist", async () => {
      mockPrisma.event.findUnique.mockResolvedValue(null);
      mockPrisma.eventType.findFirst.mockResolvedValue(null);

      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validBody);

      expect(res.status).toBe(404);
    });

    it("creates event with availableTicket equal to totalTicket", async () => {
      mockPrisma.event.findUnique.mockResolvedValue(null);
      mockPrisma.eventType.findFirst.mockResolvedValue({ eventTypeId: TYPE_ID });
      mockPrisma.event.create.mockResolvedValue(
        sampleEvent({
          eventCode: "CON-2026",
          totalTicket: 200,
          availableTicket: 200,
        }),
      );

      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(validBody);

      expect(res.status).toBe(201);
      expect(mockPrisma.event.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            totalTicket: 200,
            availableTicket: 200,
          }),
        }),
      );
      expect(res.body.payload.availableTicket).toBe(200);
    });
  });

  describe("GET /api/events", () => {
    it("returns 401 without token", async () => {
      const res = await request(app).get("/api/events");
      expect(res.status).toBe(401);
    });

    it("returns upcoming events ordered by eventStartAt asc", async () => {
      mockPrisma.event.findMany.mockResolvedValue([sampleEvent()]);

      const res = await request(app)
        .get("/api/events")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.payload).toHaveLength(1);
      expect(res.body.payload[0].ticketPrice).toBe(99.5);
      expect(mockPrisma.event.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            deletedAt: null,
            eventStartAt: expect.objectContaining({ gt: expect.any(Date) }),
          }),
          orderBy: { eventStartAt: "asc" },
        }),
      );
    });
  });

  describe("GET /api/events/search", () => {
    it("returns 401 without token", async () => {
      const res = await request(app).get("/api/events/search?name=rock");
      expect(res.status).toBe(401);
    });

    it("searches by name case-insensitively", async () => {
      mockPrisma.event.findMany.mockResolvedValue([sampleEvent()]);

      const res = await request(app)
        .get("/api/events/search?name=rock")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(mockPrisma.event.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            eventName: { contains: "rock", mode: "insensitive" },
          }),
        }),
      );
    });

    it("searches by venue case-insensitively", async () => {
      mockPrisma.event.findMany.mockResolvedValue([sampleEvent()]);

      const res = await request(app)
        .get("/api/events/search?venue=madison")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(mockPrisma.event.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            venue: { contains: "madison", mode: "insensitive" },
          }),
        }),
      );
    });

    it("searches by category name", async () => {
      mockPrisma.event.findMany.mockResolvedValue([sampleEvent()]);

      const res = await request(app)
        .get("/api/events/search?category=concert")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(mockPrisma.event.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            eventType: {
              eventType: { contains: "concert", mode: "insensitive" },
            },
          }),
        }),
      );
    });

    it("searches by eventTypeId", async () => {
      mockPrisma.event.findMany.mockResolvedValue([sampleEvent()]);

      const res = await request(app)
        .get(`/api/events/search?eventTypeId=${TYPE_ID}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(mockPrisma.event.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ eventTypeId: TYPE_ID }),
        }),
      );
    });

    it("searches by date range and price range combined", async () => {
      mockPrisma.event.findMany.mockResolvedValue([sampleEvent()]);

      const res = await request(app)
        .get(
          "/api/events/search?startDate=2026-01-01&endDate=2027-01-01&minPrice=20&maxPrice=150",
        )
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(mockPrisma.event.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            eventStartAt: { gte: expect.any(Date), lte: expect.any(Date) },
            ticketPrice: { gte: 20, lte: 150 },
          }),
        }),
      );
    });

    it("returns 400 when minPrice > maxPrice", async () => {
      const res = await request(app)
        .get("/api/events/search?minPrice=200&maxPrice=50")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(400);
    });

    it("returns 400 when startDate > endDate", async () => {
      const res = await request(app)
        .get("/api/events/search?startDate=2027-05-01&endDate=2027-01-01")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(400);
    });
  });

  describe("PUT /api/events/:id (Admin only)", () => {
    it("returns 403 for non-admin user", async () => {
      const res = await request(app)
        .put(`/api/events/${EVENT_ID}`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ eventName: "Updated" });
      expect(res.status).toBe(403);
    });

    it("returns 400 when body is empty", async () => {
      const res = await request(app)
        .put(`/api/events/${EVENT_ID}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({});
      expect(res.status).toBe(400);
    });

    it("returns 404 when event does not exist", async () => {
      mockPrisma.event.findFirst.mockResolvedValue(null);

      const res = await request(app)
        .put(`/api/events/${EVENT_ID}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ eventName: "Updated" });
      expect(res.status).toBe(404);
    });

    it("returns 409 when updating to a duplicate eventCode", async () => {
      mockPrisma.event.findFirst.mockResolvedValue(sampleEvent());
      mockPrisma.event.findUnique.mockResolvedValue(
        sampleEvent({ eventID: "other-id", eventCode: "EVT-999" }),
      );

      const res = await request(app)
        .put(`/api/events/${EVENT_ID}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ eventCode: "EVT-999" });
      expect(res.status).toBe(409);
    });

    it("returns 400 if totalTicket is reduced below already booked seats", async () => {
      // totalTicket = 100, availableTicket = 80 => 20 booked
      mockPrisma.event.findFirst.mockResolvedValue(sampleEvent());

      const res = await request(app)
        .put(`/api/events/${EVENT_ID}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ totalTicket: 10 });
      expect(res.status).toBe(400);
    });

    it("updates event and adjusts availableTicket proportionally", async () => {
      // 20 booked seats; new totalTicket = 150 => availableTicket = 130
      mockPrisma.event.findFirst.mockResolvedValue(sampleEvent());
      mockPrisma.eventType.findFirst.mockResolvedValue({
        eventTypeId: OTHER_TYPE_ID,
      });
      mockPrisma.event.update.mockResolvedValue(
        sampleEvent({
          eventName: "Updated Rock Fest",
          totalTicket: 150,
          availableTicket: 130,
          eventTypeId: OTHER_TYPE_ID,
        }),
      );

      const res = await request(app)
        .put(`/api/events/${EVENT_ID}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventName: "Updated Rock Fest",
          totalTicket: 150,
          eventTypeId: OTHER_TYPE_ID,
        });

      expect(res.status).toBe(200);
      expect(res.body.payload.availableTicket).toBe(130);
    });
  });

  describe("DELETE /api/events/:id (Admin only)", () => {
    it("returns 403 for non-admin user", async () => {
      const res = await request(app)
        .delete(`/api/events/${EVENT_ID}`)
        .set("Authorization", `Bearer ${userToken}`);
      expect(res.status).toBe(403);
    });

    it("returns 404 when event does not exist", async () => {
      mockPrisma.event.findFirst.mockResolvedValue(null);

      const res = await request(app)
        .delete(`/api/events/${EVENT_ID}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });

    it("soft-deletes event for admin", async () => {
      mockPrisma.event.findFirst.mockResolvedValue(sampleEvent());
      mockPrisma.event.update.mockResolvedValue(
        sampleEvent({ deletedAt: new Date() }),
      );

      const res = await request(app)
        .delete(`/api/events/${EVENT_ID}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(mockPrisma.event.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { eventID: EVENT_ID },
          data: { deletedAt: expect.any(Date) },
        }),
      );
    });
  });

  describe("POST /api/events/:id/add-seats (Admin only)", () => {
    it("returns 403 for non-admin user", async () => {
      const res = await request(app)
        .post(`/api/events/${EVENT_ID}/add-seats`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ seats: 50 });
      expect(res.status).toBe(403);
    });

    it("returns 400 when seats is 0, negative, or non-integer", async () => {
      const res1 = await request(app)
        .post(`/api/events/${EVENT_ID}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 0 });
      const res2 = await request(app)
        .post(`/api/events/${EVENT_ID}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 2.5 });
      expect(res1.status).toBe(400);
      expect(res2.status).toBe(400);
    });

    it("returns 404 when event does not exist", async () => {
      mockPrisma.event.findFirst.mockResolvedValue(null);

      const res = await request(app)
        .post(`/api/events/${EVENT_ID}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 50 });
      expect(res.status).toBe(404);
    });

    it("increments totalTicket and availableTicket for admin", async () => {
      mockPrisma.event.findFirst.mockResolvedValue(sampleEvent());
      mockPrisma.event.update.mockResolvedValue(
        sampleEvent({ totalTicket: 150, availableTicket: 130 }),
      );

      const res = await request(app)
        .post(`/api/events/${EVENT_ID}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(res.status).toBe(200);
      expect(res.body.payload.availableTicket).toBe(130);
      expect(mockPrisma.event.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: {
            totalTicket: { increment: 50 },
            availableTicket: { increment: 50 },
          },
        }),
      );
    });
  });
});
