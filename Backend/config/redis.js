import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

// Better error logging
redisClient.on("error", (err) => {
  console.error("❌ Redis Client Error:", err.message);
});

// Clean async connect function
export const connectRedis = async () => {
  try {
    await redisClient.connect();
    console.log("✅ Redis Connected");
  } catch (error) {
    console.error("❌ Redis Connection Failed:", error.message);
    process.exit(1); // stop server if Redis is critical
  }
};

export default redisClient;
