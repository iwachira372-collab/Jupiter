import "dotenv/config";
import { Worker } from "bullmq";
import { redis } from "../config/redis";
import AfricasTalking from "africastalking";

const apiKey = process.env.AT_API_KEY;
const username = process.env.AT_USERNAME;

if (!apiKey || !username) {
  console.warn(
    "⚠️  Africa's Talking credentials not configured. SMS will not be sent."
  );
}

const at =
  apiKey && username
    ? AfricasTalking({
        apiKey,
        username,
      })
    : null;

const sms = at?.SMS || null;

const worker = new Worker(
  "sms-queue",
  async (job) => {
    const { phone, message } = job.data;

    console.log(`📤 Sending SMS to ${phone}`);

    if (!sms) {
      console.warn(
        "⚠️  SMS service not available. Job will be marked as completed but SMS will not be sent."
      );
      return { success: false, message: "SMS service not configured" };
    }

    try {
      const result = await sms.send({
        to: [phone],
        message,
        from: process.env.AT_SENDER_ID,
      });

      console.log("✅ Sent:", result);
      return result;
    } catch (error) {
      console.error("❌ Failed:", error);
      throw error;
    }
  },
  {
    connection: redis,
  }
);

console.log("🚀 SMS Worker running (REAL MODE)");