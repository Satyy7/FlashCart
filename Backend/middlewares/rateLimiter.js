import redisClient from "../config/redis.js";

const WINDOW_SIZE = 60; // seconds
const MAX_REQUESTS = 5;

const slidingWindowRateLimiter = async (req, res, next) => {
  try {
    const userKey = req.user?._id?.toString() || req.ip;
    const key = `rate_limit:${userKey}`;

    const currentTime = Date.now();
    const windowStart = currentTime - WINDOW_SIZE * 1000;

    // 1️⃣ Remove old timestamps
    await redisClient.zRemRangeByScore(key, 0, windowStart);

    // 2️⃣ Add current request timestamp
    await redisClient.zAdd(key, {
      score: currentTime,
      value: currentTime.toString(),
    });

    // 3️⃣ Count number of requests
    const requestCount = await redisClient.zCard(key);

    if (requestCount > MAX_REQUESTS) {
      return res.status(429).json({
        error: "Too many checkout attempts. Please try again later.",
      });
    }

    // 4️⃣ Set expiration (auto cleanup)
    await redisClient.expire(key, WINDOW_SIZE);

    next();
  } catch (error) {
    console.error("Rate limiter error:", error);
    next(); // fail-open (optional)
  }
};

export default slidingWindowRateLimiter;
