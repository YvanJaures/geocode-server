import { redis } from "./cache.js";
/**
 * 
 * @param {import("express").Request} req 
 * @param {import("express").Response} res 
 * @param {import("express").NextFunction} next 
 * @param {Object} options 
 */
export function RateLimiting(options) {
  return async (req, res, next) => {
    const userId = req.user?.id || "invité";
    const ip = req.ip;
    const route = req.originalUrl;

    const key = `rate:${userId}:${ip}:${route}`;

   try {
    const count = await redis.incr(key);
    if (count === 1) {
      await redis.expire(key, options.window);
    }
    const ex=await redis.ttl(key)
    function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    return `${h}:${m}:${s}`;
    }
    if (count > options.max) {
      return res.status(429).json({
        message: "Limite de requêtes dépassée! Réessayer dans "+formatTime(ex),
      });
    }
    } catch (err) {
    console.warn("Redis down, skipping rate limit");
    return next(); 
    }

    next();
  };
}