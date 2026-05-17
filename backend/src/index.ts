import Fastify from "fastify";
import { prisma } from "./config/prisma";
import { smsQueue } from "./queues/smsQueue";

const app = Fastify();

/* =========================
   HEALTH CHECK
========================= */
app.get("/health", async () => {
  return { status: "OK", service: "Bulk SMS Backend" };
});

/* =========================
   CREATE SUBSCRIBER
========================= */
app.post("/subscribers", async (request, reply) => {
  let { phone } = request.body as { phone: string };

  if (!phone) {
    return reply.status(400).send({ error: "Phone is required" });
  }

  phone = phone.replace(/\s/g, "");

  if (phone.startsWith("07") || phone.startsWith("01")) {
    phone = "+254" + phone.substring(1);
  }

  const kenyanPhoneRegex = /^\+254[17]\d{8}$/;

  if (!kenyanPhoneRegex.test(phone)) {
    return reply.status(400).send({
      error: "Invalid Kenyan phone number",
    });
  }

  const existing = await prisma.subscriber.findUnique({
    where: { phone },
  });

  if (existing) {
    return {
      message: "Subscriber already exists",
      subscriber: existing,
    };
  }

  const subscriber = await prisma.subscriber.create({
    data: { phone },
  });

  return {
    message: "Subscriber created",
    normalizedPhone: phone,
    subscriber,
  };
});

/* =========================
   COUNT SUBSCRIBERS (TEST)
========================= */
app.get("/test-db", async () => {
  const count = await prisma.subscriber.count();
  return { subscribers: count };
});

/* =========================
   QUEUE SMS TO ALL USERS
========================= */
app.post("/send-sms", async (request, reply) => {
  const { message } = request.body as { message: string };

  if (!message) {
    return reply.status(400).send({ error: "Message is required" });
  }

  const subscribers = await prisma.subscriber.findMany();

  const jobs = subscribers.map((sub) => ({
    name: "send-sms",
    data: {
      phone: sub.phone,
      message,
    },
  }));

  await smsQueue.addBulk(jobs);

  return {
    message: "SMS jobs queued",
    total: subscribers.length,
  };
});

/* =========================
   START SERVER
========================= */
const start = async () => {
  await app.listen({ port: 3000 });
  console.log("Server running on http://localhost:3000");
};

start();