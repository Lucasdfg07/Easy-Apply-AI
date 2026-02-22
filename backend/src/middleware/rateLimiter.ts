import { Request, Response, NextFunction } from 'express';

interface RateLimiterConfig {
  windowMs: number;
  max: number;
  skipSuccessfulRequests?: boolean;
  message?: string;
}

const store = new Map<string, { count: number; resetTime: number }>();

export const rateLimiter = (config: RateLimiterConfig) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || 'unknown';
    const now = Date.now();
    const record = store.get(ip);

    if (record && now < record.resetTime) {
      if (record.count >= config.max) {
        return res.status(429).json({ error: config.message || 'Too many requests' });
      }
      record.count++;
    } else {
      store.set(ip, { count: 1, resetTime: now + config.windowMs });
    }

    // Cleanup old entries
    if (store.size > 10000) {
      for (const [key, value] of store.entries()) {
        if (now > value.resetTime) {
          store.delete(key);
        }
      }
    }

    next();
  };
};
