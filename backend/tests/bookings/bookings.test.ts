import jwt from "jsonwebtoken";
import request from "supertest";
import { BookingStatus } from "@prisma/client";
import { shared_enums } from "@venuza/shared";
import { app } from "@/app";
import { env } from "@/config/env";
import { prisma } from "@/config/prisma";

const mockTx = {
  event: {
    findFirst: jest.fn(),
    updateMany: jest.fn(),
    update: jest.fn(),
  },
  booking: {
    create: jest.fn(),
    findFirst: jest.fn(),
    updateMany: jest.fn(),
    findUniqueOrThrow: jest.fn(),
  },
};

jest.mock("@/config/prisma", () => ({
  prisma: {
    $transaction: jest.fn((cb: (tx: typeof mockTx) => unknown) => cb(mockTx)),
    booking: {
      findMany: jest.fn(),
    },
  },
}));

const mockPrisma = prisma as unknown as {
  $transaction: jest.Mock;
  booking: {
    findMany: jest.Mock;
  };
};

const USER_ID = "user-1";
const OTHER_USER_ID = "user-2";
const EVENT_ID = "33333333-3333-4333-8333-333333333333";
const BOOKING_ID = "44444444-4444-4444-8444-444444444444";
const TYPE_ID = "11111111-1111-4111-8111-111111111111";

function makeToken(uid: string, role = shared_enums.Role.USER) {
  return jwt.sign({ uid, email: `${uid}@test.com`, role }, env.JWT_SECRET, {
    expiresIn: "15m",
  });
}

const userToken = makeToken(USER_ID);
const otherUserToken = makeToken(OTHER_USER_ID);

function sampleBooking(overrides: Record<string, unknown> = {}) {
  const future = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const now = new Date();
  return {
    bookingId: BOOKING_ID,
    userId: USER_ID,
    eventId: EVENT_ID,
    tickets: 2,
    totalPrice: "199.00",
    status: BookingStatus.CONFIRMED,
    bookedAt: now,
    cancelledAt: null,
    event: {
      eventID: EVENT_ID,
      eventCode: "EVT-001",
      eventName: "Rock Fest",
      venue: "Arena",
      ticketPrice: "99.50",
      eventStartAt: future,
      eventType: { eventTypeId: TYPE_ID, eventType: "Concert" },
    },
    ...overrides,
  };
}

describe("Bookings API", () => {
  describe("POST /api/events/:id/book", () => {
    it("returns 401 without authentication", async () => {
      const res = await request(app)
        .post(`/api/events/${EVENT_ID}/book`)
        .send({ tickets: 2 });
      expect(res.status).toBe(401);
    });

    it("returns 400 when tickets is missing", async () => {
      const res = await request(app)
        .post(`/api/events/${EVENT_ID}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({});
      expect(res.status).toBe(400);
    });

    it("returns 400 when tickets is 0", async () => {
      const res = await request(app)
        .post(`/api/events/${EVENT_ID}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 0 });
      expect(res.status).toBe(400);
    });

    it("returns 400 when tickets is negative", async () => {
      const res = await request(app)
        .post(`/api/events/${EVENT_ID}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: -3 });
      expect(res.status).toBe(400);
    });

    it("returns 400 when tickets is not a whole number", async () => {
      const res = await request(app)
        .post(`/api/events/${EVENT_ID}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 1.5 });
      expect(res.status).toBe(400);
    });

    it("returns 404 when event does not exist", async () => {
      mockTx.event.findFirst.mockResolvedValue(null);

      const res = await request(app)
        .post(`/api/events/${EVENT_ID}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 });
      expect(res.status).toBe(404);
    });

    it("returns 400 when event has already started or passed", async () => {
      mockTx.event.findFirst.mockResolvedValue({
        eventID: EVENT_ID,
        ticketPrice: "50.00",
        eventStartAt: new Date(Date.now() - 60000),
        availableTicket: 10,
      });

      const res = await request(app)
        .post(`/api/events/${EVENT_ID}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(400);
      expect(mockTx.event.updateMany).not.toHaveBeenCalled();
    });

    it("returns 400 when requested tickets exceed available seats (atomic guard)", async () => {
      mockTx.event.findFirst.mockResolvedValue({
        eventID: EVENT_ID,
        ticketPrice: "50.00",
        eventStartAt: new Date(Date.now() + 86400000),
        availableTicket: 1,
      });
      mockTx.event.updateMany.mockResolvedValue({ count: 0 });

      const res = await request(app)
        .post(`/api/events/${EVENT_ID}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(400);
      expect(mockTx.booking.create).not.toHaveBeenCalled();
    });

    it("books tickets atomically, computes totalPrice, and returns 201", async () => {
      mockTx.event.findFirst.mockResolvedValue({
        eventID: EVENT_ID,
        ticketPrice: "99.50",
        eventStartAt: new Date(Date.now() + 86400000),
        availableTicket: 10,
      });
      mockTx.event.updateMany.mockResolvedValue({ count: 1 });
      mockTx.booking.create.mockResolvedValue(sampleBooking());

      const res = await request(app)
        .post(`/api/events/${EVENT_ID}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(201);
      expect(mockTx.event.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            eventID: EVENT_ID,
            availableTicket: { gte: 2 },
          }),
          data: { availableTicket: { decrement: 2 } },
        }),
      );
      expect(mockTx.booking.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: USER_ID,
            eventId: EVENT_ID,
            tickets: 2,
            totalPrice: 199,
            status: BookingStatus.CONFIRMED,
          }),
        }),
      );
      expect(res.body.payload.totalPrice).toBe(199);
      expect(res.body.payload.status).toBe("CONFIRMED");
    });
  });

  describe("GET /api/bookings/me", () => {
    it("returns 401 without token", async () => {
      const res = await request(app).get("/api/bookings/me");
      expect(res.status).toBe(401);
    });

    it("returns logged-in user's bookings ordered newest first", async () => {
      mockPrisma.booking.findMany.mockResolvedValue([sampleBooking()]);

      const res = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.payload).toHaveLength(1);
      expect(mockPrisma.booking.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: USER_ID, deletedAt: null },
          orderBy: { bookedAt: "desc" },
        }),
      );
    });

    it("returns empty array when user has no bookings", async () => {
      mockPrisma.booking.findMany.mockResolvedValue([]);

      const res = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.payload).toEqual([]);
    });
  });

  describe("POST /api/bookings/:id/cancel", () => {
    it("returns 401 without token", async () => {
      const res = await request(app).post(`/api/bookings/${BOOKING_ID}/cancel`);
      expect(res.status).toBe(401);
    });

    it("returns 404 when booking does not exist", async () => {
      mockTx.booking.findFirst.mockResolvedValue(null);

      const res = await request(app)
        .post(`/api/bookings/${BOOKING_ID}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);
      expect(res.status).toBe(404);
    });

    it("returns 403 when another user tries to cancel the booking", async () => {
      mockTx.booking.findFirst.mockResolvedValue({
        bookingId: BOOKING_ID,
        userId: USER_ID,
        eventId: EVENT_ID,
        tickets: 2,
        status: BookingStatus.CONFIRMED,
        event: { eventStartAt: new Date(Date.now() + 86400000) },
      });

      const res = await request(app)
        .post(`/api/bookings/${BOOKING_ID}/cancel`)
        .set("Authorization", `Bearer ${otherUserToken}`);

      expect(res.status).toBe(403);
      expect(mockTx.event.update).not.toHaveBeenCalled();
    });

    it("returns 400 when booking is already cancelled", async () => {
      mockTx.booking.findFirst.mockResolvedValue({
        bookingId: BOOKING_ID,
        userId: USER_ID,
        eventId: EVENT_ID,
        tickets: 2,
        status: BookingStatus.CANCELLED,
        event: { eventStartAt: new Date(Date.now() + 86400000) },
      });

      const res = await request(app)
        .post(`/api/bookings/${BOOKING_ID}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(mockTx.event.update).not.toHaveBeenCalled();
    });

    it("returns 400 when event has already started", async () => {
      mockTx.booking.findFirst.mockResolvedValue({
        bookingId: BOOKING_ID,
        userId: USER_ID,
        eventId: EVENT_ID,
        tickets: 2,
        status: BookingStatus.CONFIRMED,
        event: { eventStartAt: new Date(Date.now() - 60000) },
      });

      const res = await request(app)
        .post(`/api/bookings/${BOOKING_ID}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(mockTx.event.update).not.toHaveBeenCalled();
    });

    it("returns 400 on concurrent double-cancel when atomic updateMany matches 0 rows", async () => {
      mockTx.booking.findFirst.mockResolvedValue({
        bookingId: BOOKING_ID,
        userId: USER_ID,
        eventId: EVENT_ID,
        tickets: 2,
        status: BookingStatus.CONFIRMED,
        event: { eventStartAt: new Date(Date.now() + 86400000) },
      });
      mockTx.booking.updateMany.mockResolvedValue({ count: 0 });

      const res = await request(app)
        .post(`/api/bookings/${BOOKING_ID}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(mockTx.event.update).not.toHaveBeenCalled();
    });

    it("cancels booking and returns seats to event atomically", async () => {
      const cancelledAt = new Date();
      mockTx.booking.findFirst.mockResolvedValue({
        bookingId: BOOKING_ID,
        userId: USER_ID,
        eventId: EVENT_ID,
        tickets: 2,
        status: BookingStatus.CONFIRMED,
        event: { eventStartAt: new Date(Date.now() + 86400000) },
      });
      mockTx.booking.updateMany.mockResolvedValue({ count: 1 });
      mockTx.event.update.mockResolvedValue({ availableTicket: 82 });
      mockTx.booking.findUniqueOrThrow.mockResolvedValue(
        sampleBooking({
          status: BookingStatus.CANCELLED,
          cancelledAt,
        }),
      );

      const res = await request(app)
        .post(`/api/bookings/${BOOKING_ID}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.payload.status).toBe("CANCELLED");
      expect(mockTx.event.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { eventID: EVENT_ID },
          data: { availableTicket: { increment: 2 } },
        }),
      );
    });
  });
});
